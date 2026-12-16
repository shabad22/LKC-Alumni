import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { googleDriveIntegration } from "@/db/schema";

const DRIVE_API = "https://www.googleapis.com/drive/v3";
const DRIVE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";
const DRIVE_INTEGRATION_ID = "lkc-alumni-drive";

type DrivePermission = {
  id?: string;
  type?: string;
  role?: string;
  permissionDetails?: { inherited?: boolean }[];
};

export type DriveVisibilityChange =
  | { kind: "created"; permissionId: string }
  | { kind: "updated"; permissionId: string; previousRole: string }
  | { kind: "deleted"; permissions: { role: string }[] };
const DEFAULT_DRIVE_FOLDERS = {
  GOOGLE_DRIVE_PENDING_FOLDER_ID: "1tfOaxHClX9w2hta4ZbukTHm2_xd3Qds4",
  GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID: "1AKGcOFC6jo3HF1veh6_nBCUi9jGLvzPE",
  GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID: "1AKGcOFC6jo3HF1veh6_nBCUi9jGLvzPE",
} as const;

function encryptionKey() {
  const source = process.env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY;
  if (!source || source.length < 32) throw new Error("Set GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY to a private value of at least 32 characters.");
  return createHash("sha256").update(source).digest();
}

export function ensureDriveEncryptionConfigured() {
  void encryptionKey();
}

export function encryptDriveSecret(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptDriveSecret(value: string) {
  const [iv, tag, encrypted] = value.split(".").map((part) => Buffer.from(part, "base64url"));
  if (!iv || !tag || !encrypted || iv.length !== 12 || tag.length !== 16) throw new Error("Stored Google Drive credential is invalid.");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export function getDriveOAuthConfig() {
  const clientId = process.env.GOOGLE_DRIVE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_DRIVE_CLIENT_SECRET;
  const baseUrl = process.env.BETTER_AUTH_URL;
  if (!clientId || !clientSecret || !baseUrl) throw new Error("Configure GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET, and BETTER_AUTH_URL.");
  return { clientId, clientSecret, redirectUri: new URL("/api/google-drive/callback", baseUrl).toString() };
}

export function getDriveFolderId(envName: "GOOGLE_DRIVE_PENDING_FOLDER_ID" | "GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID" | "GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID") {
  const value = process.env[envName]?.trim() || DEFAULT_DRIVE_FOLDERS[envName];
  return value.match(/^[a-zA-Z0-9_-]{10,}$/) ? value : (value.match(/\/folders\/([a-zA-Z0-9_-]+)/)?.[1] ?? (() => { throw new Error(`${envName} must be a Google Drive folder ID or folder URL.`); })());
}

export async function getDriveConnection() {
  const [connection] = await db.select().from(googleDriveIntegration).where(eq(googleDriveIntegration.id, DRIVE_INTEGRATION_ID)).limit(1);
  return connection ?? null;
}

export async function saveDriveConnection(accountEmail: string, refreshToken: string) {
  const encryptedRefreshToken = encryptDriveSecret(refreshToken);
  const existing = await getDriveConnection();
  if (existing) {
    await db.update(googleDriveIntegration).set({ accountEmail, encryptedRefreshToken, updatedAt: new Date() }).where(eq(googleDriveIntegration.id, DRIVE_INTEGRATION_ID));
  } else {
    await db.insert(googleDriveIntegration).values({ id: DRIVE_INTEGRATION_ID, accountEmail, encryptedRefreshToken });
  }
}

async function getRefreshToken() {
  const connection = await getDriveConnection();
  if (!connection) throw new Error("Google Drive is not connected. An owner admin must connect the official Drive account.");
  return decryptDriveSecret(connection.encryptedRefreshToken);
}

export async function getGoogleAccessToken() {
  const { clientId, clientSecret } = getDriveOAuthConfig();
  const refreshToken = await getRefreshToken();
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }),
    cache: "no-store",
  });
  const payload = await response.json() as { access_token?: string; error?: string };
  if (!response.ok || !payload.access_token) throw new Error(`Google access token refresh failed (${payload.error ?? response.status}).`);
  return payload.access_token;
}

export async function driveApiFetch(path: string, init: RequestInit = {}) {
  const accessToken = await getGoogleAccessToken();
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${accessToken}`);
  return fetch(`${DRIVE_API}${path}`, { ...init, headers, cache: "no-store" });
}

export async function createDriveResumableUpload(input: {
  name: string;
  mimeType: string;
  byteSize: number;
  parentId: string;
}) {
  const accessToken = await getGoogleAccessToken();
  const response = await fetch(`${DRIVE_UPLOAD_API}/files?uploadType=resumable&fields=id,name,mimeType,webViewLink,parents`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-type": input.mimeType,
      "x-upload-content-length": String(input.byteSize),
    },
    body: JSON.stringify({ name: input.name, mimeType: input.mimeType, parents: [input.parentId] }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Google Drive could not start the upload (${response.status}).`);
  const sessionUri = response.headers.get("location");
  if (!sessionUri || new URL(sessionUri).origin !== "https://www.googleapis.com") throw new Error("Google Drive returned an invalid resumable upload session.");
  return sessionUri;
}

export async function createDriveResumableUpdate(input: {
  fileId: string;
  mimeType: string;
  byteSize: number;
}) {
  const accessToken = await getGoogleAccessToken();
  const response = await fetch(`${DRIVE_UPLOAD_API}/files/${encodeURIComponent(input.fileId)}?uploadType=resumable&fields=id,name,mimeType,webViewLink`, {
    method: "PATCH",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json; charset=UTF-8",
      "x-upload-content-type": input.mimeType,
      "x-upload-content-length": String(input.byteSize),
    },
    body: JSON.stringify({ mimeType: input.mimeType }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Google Drive could not start replacing the file (${response.status}).`);
  const sessionUri = response.headers.get("location");
  if (!sessionUri || new URL(sessionUri).origin !== "https://www.googleapis.com") throw new Error("Google Drive returned an invalid replacement upload session.");
  return sessionUri;
}

export function extractDriveFileId(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!["drive.google.com", "docs.google.com"].includes(url.hostname)) return null;
    const pathMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const id = pathMatch?.[1] ?? url.searchParams.get("id");
    return id && /^[a-zA-Z0-9_-]{10,}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function moveDriveFile(fileId: string, targetFolderId: string): Promise<string[] | null> {
  const metadataResponse = await driveApiFetch(`/files/${encodeURIComponent(fileId)}?fields=id,parents&supportsAllDrives=true`);
  if (!metadataResponse.ok) throw new Error(`Could not inspect Drive file ${fileId} (${metadataResponse.status}).`);
  const metadata = await metadataResponse.json() as { parents?: string[] };
  const parents = metadata.parents ?? [];
  if (parents.includes(targetFolderId)) return null;
  const query = new URLSearchParams({ addParents: targetFolderId, fields: "id,parents", supportsAllDrives: "true" });
  if (parents.length) query.set("removeParents", parents.join(","));
  const moved = await driveApiFetch(`/files/${encodeURIComponent(fileId)}?${query}`, { method: "PATCH" });
  if (!moved.ok) throw new Error(`Could not move Drive file ${fileId} (${moved.status}).`);
  return parents;
}

export async function setDriveFilePublic(fileId: string, isPublic: boolean): Promise<DriveVisibilityChange | null> {
  const query = new URLSearchParams({
    fields: "permissions(id,type,role,permissionDetails(inherited))",
    supportsAllDrives: "true",
  });
  const response = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions?${query}`);
  if (!response.ok) throw new Error(`Could not inspect Drive sharing for file ${fileId} (${response.status}).`);
  const payload = await response.json() as { permissions?: DrivePermission[] };
  const directAnyone = (payload.permissions ?? []).filter((permission) =>
    permission.type === "anyone" &&
    permission.id &&
    !permission.permissionDetails?.some((detail) => detail.inherited),
  );

  if (isPublic) {
    const existing = directAnyone[0];
    if (existing?.id && existing.role === "reader") return null;
    if (existing?.id) {
      const updated = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(existing.id)}?supportsAllDrives=true`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: "reader" }),
      });
      if (!updated.ok) throw new Error(`Could not set public viewer access for Drive file ${fileId} (${updated.status}).`);
      return { kind: "updated", permissionId: existing.id, previousRole: existing.role ?? "reader" };
    }
    const created = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "anyone", role: "reader" }),
    });
    if (!created.ok) throw new Error(`Could not enable public viewer access for Drive file ${fileId} (${created.status}). Check the Workspace external-sharing policy.`);
    const permission = await created.json() as DrivePermission;
    if (!permission.id) throw new Error(`Google Drive did not return the new public permission for file ${fileId}.`);
    return { kind: "created", permissionId: permission.id };
  }

  if (!directAnyone.length) return null;
  for (const permission of directAnyone) {
    const deleted = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(permission.id!)}?supportsAllDrives=true`, { method: "DELETE" });
    if (!deleted.ok) throw new Error(`Could not remove public viewer access from Drive file ${fileId} (${deleted.status}).`);
  }
  return { kind: "deleted", permissions: directAnyone.map((permission) => ({ role: permission.role ?? "reader" })) };
}

export async function restoreDriveFileVisibility(fileId: string, change: DriveVisibilityChange) {
  if (change.kind === "created") {
    const response = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(change.permissionId)}?supportsAllDrives=true`, { method: "DELETE" });
    if (!response.ok) throw new Error(`Could not roll back public Drive sharing for file ${fileId} (${response.status}).`);
    return;
  }
  if (change.kind === "updated") {
    const response = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(change.permissionId)}?supportsAllDrives=true`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role: change.previousRole }),
    });
    if (!response.ok) throw new Error(`Could not restore Drive sharing for file ${fileId} (${response.status}).`);
    return;
  }
  for (const permission of change.permissions) {
    const response = await driveApiFetch(`/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "anyone", role: permission.role }),
    });
    if (!response.ok) throw new Error(`Could not restore Drive sharing for file ${fileId} (${response.status}).`);
  }
}

export async function restoreDriveFileParents(fileId: string, previousParents: string[]) {
  if (!previousParents.length) throw new Error(`Drive file ${fileId} has no previous parent to restore.`);
  const metadataResponse = await driveApiFetch(`/files/${encodeURIComponent(fileId)}?fields=id,parents`);
  if (!metadataResponse.ok) throw new Error(`Could not inspect Drive file ${fileId} during rollback (${metadataResponse.status}).`);
  const metadata = await metadataResponse.json() as { parents?: string[] };
  const currentParents = metadata.parents ?? [];
  if (previousParents.every((parent) => currentParents.includes(parent))) return;
  const query = new URLSearchParams({ addParents: previousParents[0], fields: "id,parents" });
  if (currentParents.length) query.set("removeParents", currentParents.join(","));
  const restored = await driveApiFetch(`/files/${encodeURIComponent(fileId)}?${query}`, { method: "PATCH" });
  if (!restored.ok) throw new Error(`Could not restore Drive file ${fileId} to its previous folder (${restored.status}).`);
}

export function createUploadToken() {
  return randomBytes(32).toString("base64url");
}

export function hashUploadToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createOpaqueUploadId() {
  return randomBytes(24).toString("base64url");
}

export const googleDriveIntegrationId = DRIVE_INTEGRATION_ID;
