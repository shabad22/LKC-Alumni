import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { alumni, alumniMedia, googleDriveUpload } from "@/db/schema";
import { createDriveResumableUpdate, createOpaqueUploadId, encryptDriveSecret, extractDriveFileId } from "@/lib/google-drive";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const AUDIO_TYPES = ["audio/mp4", "audio/x-m4a", "audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm"];

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json() as { target?: string; mediaId?: string; fileName?: string; mimeType?: string; byteSize?: number };
    if (!/^[0-9a-f-]{36}$/i.test(id) || !body.target || !body.fileName || !body.mimeType || !Number.isInteger(body.byteSize)) {
      return NextResponse.json({ error: "Choose a valid replacement file." }, { status: 400 });
    }
    const [record] = await db.select({ id: alumni.id, status: alumni.status, photoDriveFileId: alumni.photoDriveFileId }).from(alumni).where(eq(alumni.id, id)).limit(1);
    if (!record) return NextResponse.json({ error: "Alumni record was not found." }, { status: 404 });
    if (record.status === "archived" && !(await isPrimaryAdminAccount(admin.id))) return NextResponse.json({ error: "Only the primary administrator can change archived records." }, { status: 403 });

    let fileId: string | null = null;
    let kindPrefix: "rp" | "rv" | "ra" = "rp";
    let maxBytes = MAX_PHOTO_BYTES;
    let allowedTypes = PHOTO_TYPES;
    if (body.target === "profile-photo") {
      fileId = record.photoDriveFileId ?? extractDriveFileId((await db.select({ photoUrl: alumni.photoUrl }).from(alumni).where(eq(alumni.id, id)).limit(1))[0]?.photoUrl);
      if (fileId && !record.photoDriveFileId) await db.update(alumni).set({ photoDriveFileId: fileId }).where(eq(alumni.id, id));
    } else if ((body.target === "video" || body.target === "audio") && body.mediaId) {
      const mediaType = body.target;
      const [media] = await db.select({ id: alumniMedia.id, googleDriveFileId: alumniMedia.googleDriveFileId, mediaUrl: alumniMedia.mediaUrl }).from(alumniMedia)
        .where(and(eq(alumniMedia.id, body.mediaId), eq(alumniMedia.alumniId, id), eq(alumniMedia.mediaType, mediaType))).limit(1);
      fileId = media?.googleDriveFileId ?? extractDriveFileId(media?.mediaUrl);
      if (fileId && media && !media.googleDriveFileId) await db.update(alumniMedia).set({ googleDriveFileId: fileId }).where(eq(alumniMedia.id, media.id));
      if (body.target === "video") {
        kindPrefix = "rv";
        maxBytes = MAX_VIDEO_BYTES;
        allowedTypes = VIDEO_TYPES;
      } else {
        kindPrefix = "ra";
        maxBytes = MAX_VIDEO_BYTES;
        allowedTypes = AUDIO_TYPES;
      }
    }
    if (!fileId) return NextResponse.json({ error: "This item has no managed Google Drive file ID, so its existing link cannot be safely replaced." }, { status: 409 });
    if (!allowedTypes.includes(body.mimeType) || body.byteSize! < 1 || body.byteSize! > maxBytes || !/^[^\\/]{1,200}\.[a-zA-Z0-9]{1,10}$/.test(body.fileName)) {
      const errorMessage = body.target === "video" ? "Choose an MP4, MOV, or WebM video up to 200 MB." : body.target === "audio" ? "Choose an M4A, MP3, WAV, OGG, or WebM audio file up to 200 MB." : "Choose a JPG, PNG, or WebP image up to 15 MB.";
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const sessionUri = await createDriveResumableUpdate({ fileId, mimeType: body.mimeType, byteSize: body.byteSize! });
    const uploadId = createOpaqueUploadId();
    const kind = `${kindPrefix}${randomBytes(7).toString("hex")}`;
    await db.insert(googleDriveUpload).values({
      id: uploadId,
      alumniId: id,
      kind,
      fileName: body.fileName,
      mimeType: body.mimeType,
      byteSize: body.byteSize!,
      encryptedSessionUri: encryptDriveSecret(sessionUri),
      status: "uploading",
      driveFileId: fileId,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    return NextResponse.json({ uploadId, chunkSize: 4 * 1024 * 1024 });
  } catch (error) {
    console.error("Drive replacement setup failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Could not start replacing this Drive file. Check the Drive connection and try again." }, { status: 503 });
  }
}
