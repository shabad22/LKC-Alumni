import { timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { alumni, googleDriveUpload } from "@/db/schema";
import { createDriveResumableUpload, createOpaqueUploadId, decryptDriveSecret, encryptDriveSecret, ensureDriveEncryptionConfigured, getDriveFolderId, getGoogleAccessToken, hashUploadToken } from "@/lib/google-drive";

export const runtime = "nodejs";
const MAX_PHOTO_SIZE = 15 * 1024 * 1024;
const MAX_MESSAGE_SIZE = 200 * 1024 * 1024;
const photoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const videoTypes = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const audioTypes = new Set(["audio/aac", "audio/mp4", "audio/m4a", "audio/mpeg", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm"]);

function tokenMatches(token: string, expected: string | null) {
  if (!expected) return false;
  const received = Buffer.from(hashUploadToken(token), "hex");
  const stored = Buffer.from(expected, "hex");
  return received.length === stored.length && timingSafeEqual(received, stored);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { submissionId?: string; uploadToken?: string; kind?: string; name?: string; mimeType?: string; byteSize?: number };
    const { submissionId, uploadToken, kind, mimeType, byteSize } = body;
    const name = typeof body.name === "string" ? body.name.replace(/[\\/\u0000-\u001f]/g, "-").trim().slice(0, 180) : "";

    if (!submissionId || !/^[0-9a-f-]{36}$/i.test(submissionId) || !uploadToken || uploadToken.length > 100 || !name) {
      return NextResponse.json({ error: "Upload request is incomplete." }, { status: 400 });
    }
    const isMemoryPhoto = typeof kind === "string" && /^memory-photo-[1-5]$/.test(kind);
    if (kind !== "photo" && kind !== "audio" && kind !== "video" && !isMemoryPhoto) return NextResponse.json({ error: "Choose a profile photo, memory photo, audio, or video file." }, { status: 400 });
    const isPhoto = kind === "photo" || isMemoryPhoto;
    const supported = isPhoto ? photoTypes : kind === "audio" ? audioTypes : videoTypes;
    const maxSize = isPhoto ? MAX_PHOTO_SIZE : MAX_MESSAGE_SIZE;
    if (!mimeType || !supported.has(mimeType) || !Number.isSafeInteger(byteSize) || !byteSize || byteSize > maxSize) {
      const message = isPhoto ? "Use a JPG, PNG, or WebP photo up to 15 MB each." : kind === "audio" ? "Use an M4A, MP3, WAV, OGG, or WebM audio file up to 200 MB." : "Use an MP4, MOV, or WebM video up to 200 MB.";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const [record] = await db.select({
      status: alumni.status,
      consentStatus: alumni.consentStatus,
      sourceLabel: alumni.sourceLabel,
      submissionTokenHash: alumni.submissionTokenHash,
      submissionTokenExpiresAt: alumni.submissionTokenExpiresAt,
    }).from(alumni).where(eq(alumni.id, submissionId)).limit(1);
    if (!record || record.sourceLabel !== "Public alumni submission" || record.status !== "draft" || record.consentStatus !== "pending" ||
      !record.submissionTokenExpiresAt || record.submissionTokenExpiresAt <= new Date() || !tokenMatches(uploadToken, record.submissionTokenHash)) {
      return NextResponse.json({ error: "This story upload link has expired. Please submit the story again or contact the college." }, { status: 403 });
    }

    const [existing] = await db.select().from(googleDriveUpload).where(and(eq(googleDriveUpload.alumniId, submissionId), eq(googleDriveUpload.kind, kind))).limit(1);
    if (existing) {
      if (existing.status === "complete") return NextResponse.json({ uploadId: existing.id, complete: true });
      if (existing.byteSize !== byteSize || existing.mimeType !== mimeType || existing.fileName !== name) {
        return NextResponse.json({ error: "An upload for this file type already started with different file details." }, { status: 409 });
      }
      const sessionUri = decryptDriveSecret(existing.encryptedSessionUri);
      const accessToken = await getGoogleAccessToken();
      const status = await fetch(sessionUri, { method: "PUT", headers: { authorization: `Bearer ${accessToken}`, "content-length": "0", "content-range": `bytes */${existing.byteSize}` }, cache: "no-store" });
      if (status.status === 308) {
        const range = status.headers.get("range");
        const nextOffset = range ? Number(range.split("-").at(-1)) + 1 : 0;
        return NextResponse.json({ uploadId: existing.id, chunkSize: 4 * 1024 * 1024, nextOffset });
      }
      return NextResponse.json({ error: "The previous Drive upload session expired or completed. Please contact the college to restart this upload." }, { status: 409 });
    }

    const parentId = getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID");
    ensureDriveEncryptionConfigured();
    const sessionUri = await createDriveResumableUpload({ name: `${submissionId}-${kind}-${name}`, mimeType, byteSize, parentId });
    const uploadId = createOpaqueUploadId();
    await db.insert(googleDriveUpload).values({
      id: uploadId,
      alumniId: submissionId,
      kind,
      fileName: name,
      mimeType,
      byteSize,
      encryptedSessionUri: encryptDriveSecret(sessionUri),
      status: "uploading",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return NextResponse.json({ uploadId, chunkSize: 4 * 1024 * 1024 });
  } catch (error) {
    console.error("Story media upload initiation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The upload could not be started. The story draft is saved; please try again later." }, { status: 503 });
  }
}
