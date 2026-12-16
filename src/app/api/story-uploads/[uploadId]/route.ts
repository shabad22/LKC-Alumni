import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { alumni, alumniMedia, googleDriveUpload } from "@/db/schema";
import { decryptDriveSecret, getGoogleAccessToken, hashUploadToken } from "@/lib/google-drive";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
const CHUNK_LIMIT = 4 * 1024 * 1024;

function tokenMatches(token: string, expected: string | null) {
  if (!expected) return false;
  const received = Buffer.from(hashUploadToken(token), "hex");
  const stored = Buffer.from(expected, "hex");
  return received.length === stored.length && timingSafeEqual(received, stored);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ uploadId: string }> }) {
  try {
    const { uploadId } = await context.params;
    const token = request.headers.get("x-upload-token") ?? "";
    const range = request.headers.get("content-range")?.match(/^bytes (\d+)-(\d+)\/(\d+)$/);
    if (!/^[A-Za-z0-9_-]{30,80}$/.test(uploadId) || !range || !token) return NextResponse.json({ error: "Upload request is invalid." }, { status: 400 });

    const [upload] = await db.select().from(googleDriveUpload).where(eq(googleDriveUpload.id, uploadId)).limit(1);
    if (!upload || upload.status !== "uploading" || upload.expiresAt <= new Date()) return NextResponse.json({ error: "The upload session is no longer available." }, { status: 404 });
    const [record] = await db.select({ sourceLabel: alumni.sourceLabel, submissionTokenHash: alumni.submissionTokenHash, submissionTokenExpiresAt: alumni.submissionTokenExpiresAt, status: alumni.status, consentStatus: alumni.consentStatus }).from(alumni).where(eq(alumni.id, upload.alumniId)).limit(1);
    const isAdminUpload = token === "admin-session-upload";
    const isPublicSubmission = record?.sourceLabel === "Public alumni submission" && !isAdminUpload;
    let authorized = Boolean(record);
    if (record && isPublicSubmission) {
      authorized = record.status === "draft" && record.consentStatus === "pending" && Boolean(record.submissionTokenExpiresAt && record.submissionTokenExpiresAt > new Date() && tokenMatches(token, record.submissionTokenHash));
    } else if (record) {
      const admin = await requireAdmin();
      authorized = record.status !== "archived" || await isPrimaryAdminAccount(admin.id);
    }
    if (!authorized) {
      return NextResponse.json({ error: "You are not authorized to continue this upload." }, { status: 403 });
    }

    const bytes = Buffer.from(await request.arrayBuffer());
    const start = Number(range[1]);
    const end = Number(range[2]);
    const total = Number(range[3]);
    if (!bytes.length || bytes.length > CHUNK_LIMIT || end - start + 1 !== bytes.length || total !== upload.byteSize || end >= total || (end + 1 < total && bytes.length % (256 * 1024) !== 0)) {
      return NextResponse.json({ error: "Upload chunk size or range is invalid." }, { status: 400 });
    }

    const sessionUri = decryptDriveSecret(upload.encryptedSessionUri);
    const accessToken = await getGoogleAccessToken();
    const response = await fetch(sessionUri, {
      method: "PUT",
      headers: { authorization: `Bearer ${accessToken}`, "content-length": String(bytes.length), "content-type": upload.mimeType, "content-range": `bytes ${start}-${end}/${total}` },
      body: bytes,
      cache: "no-store",
    });
    if (response.status === 308) {
      const receivedRange = response.headers.get("range");
      const nextOffset = receivedRange ? Number(receivedRange.split("-").at(-1)) + 1 : end + 1;
      return NextResponse.json({ complete: false, nextOffset });
    }
    if (response.status !== 200 && response.status !== 201) {
      return NextResponse.json({ error: `Google Drive rejected the upload chunk (${response.status}).` }, { status: 502 });
    }

    const file = await response.json() as { id?: string; name?: string; webViewLink?: string; mimeType?: string };
    if (!file.id) return NextResponse.json({ error: "Google Drive completed the upload without returning a file ID." }, { status: 502 });
    if ((upload.kind.startsWith("rp") || upload.kind.startsWith("rv") || upload.kind.startsWith("ra")) && file.id !== upload.driveFileId) {
      return NextResponse.json({ error: "Google Drive returned a different file ID during replacement." }, { status: 502 });
    }
    const mediaUrl = file.webViewLink ?? `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;

    await db.transaction(async (tx) => {
      await tx.update(googleDriveUpload).set({ status: "complete", driveFileId: file.id!, webViewUrl: mediaUrl, updatedAt: new Date() }).where(eq(googleDriveUpload.id, upload.id));
      if (upload.kind === "photo") {
        await tx.update(alumni).set({ photoUrl: mediaUrl, photoDriveFileId: file.id!, updatedAt: new Date() }).where(eq(alumni.id, upload.alumniId));
      } else if (upload.kind.startsWith("rp") || upload.kind.startsWith("rv") || upload.kind.startsWith("ra")) {
        // The existing Drive file was updated in place, so its record URL and sharing stay intact.
      } else if (upload.kind.startsWith("memory-photo-")) {
        await tx.insert(alumniMedia).values({
          alumniId: upload.alumniId,
          mediaType: "photo",
          title: `College memory ${upload.kind.slice("memory-photo-".length)}`,
          mediaUrl,
          googleDriveFileId: file.id!,
          displayOrder: 10 + Number(upload.kind.slice("memory-photo-".length)),
          status: "draft",
        });
      } else {
        await tx.insert(alumniMedia).values({
          alumniId: upload.alumniId,
          mediaType: upload.kind === "audio" ? "audio" : "video",
          title: upload.fileName,
          mediaUrl,
          googleDriveFileId: file.id!,
          displayOrder: 0,
          status: "draft",
        });
      }
    });
    return NextResponse.json({ complete: true, fileName: file.name ?? upload.fileName });
  } catch (error) {
    console.error("Story media upload chunk failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The media upload was interrupted. Retry the upload or contact the college." }, { status: 503 });
  }
}
