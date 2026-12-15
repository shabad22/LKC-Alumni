import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { alumni, alumniMedia, googleDriveUpload } from "@/db/schema";
import { createOpaqueUploadId, createDriveResumableUpload, decryptDriveSecret, encryptDriveSecret, getDriveFolderId, getGoogleAccessToken } from "@/lib/google-drive";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

const photoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxPhotoSize = 15 * 1024 * 1024;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Alumni record not found." }, { status: 404 });
    const [record] = await db.select({ status: alumni.status }).from(alumni).where(eq(alumni.id, id)).limit(1);
    if (!record) return NextResponse.json({ error: "Alumni record not found." }, { status: 404 });
    if (record.status === "archived" && !(await isPrimaryAdminAccount(admin.id))) {
      return NextResponse.json({ error: "Only the primary administrator can edit archived records." }, { status: 403 });
    }

    const body = await request.json() as { kind?: string; name?: string; mimeType?: string; byteSize?: number };
    const { kind, mimeType, byteSize } = body;
    const name = typeof body.name === "string" ? body.name.replace(/[\\/\u0000-\u001f]/g, "-").trim().slice(0, 180) : "";
    if (!/^memory-photo-[1-5]$/.test(kind ?? "") || !name || !mimeType || !photoTypes.has(mimeType) || !Number.isSafeInteger(byteSize) || !byteSize || byteSize > maxPhotoSize) {
      return NextResponse.json({ error: "Choose a JPG, PNG, or WebP photo up to 15 MB." }, { status: 400 });
    }

    const existingPhotos = await db.select({ id: alumniMedia.id }).from(alumniMedia).where(and(eq(alumniMedia.alumniId, id), eq(alumniMedia.mediaType, "photo"))).limit(5);
    const [existingUpload] = await db.select({ id: googleDriveUpload.id, status: googleDriveUpload.status }).from(googleDriveUpload).where(and(eq(googleDriveUpload.alumniId, id), eq(googleDriveUpload.kind, kind!))).limit(1);
    if (existingPhotos.length >= 5) return NextResponse.json({ error: "This profile already has five college memory photos." }, { status: 409 });
    if (existingUpload) {
      if (existingUpload.status === "complete") return NextResponse.json({ complete: true });
      const [upload] = await db.select().from(googleDriveUpload).where(eq(googleDriveUpload.id, existingUpload.id)).limit(1);
      if (!upload || upload.expiresAt <= new Date() || upload.byteSize !== byteSize || upload.mimeType !== mimeType || upload.fileName !== name) {
        return NextResponse.json({ error: "The previous upload session expired or has different file details." }, { status: 409 });
      }
      const sessionUri = decryptDriveSecret(upload.encryptedSessionUri);
      const accessToken = await getGoogleAccessToken();
      const status = await fetch(sessionUri, { method: "PUT", headers: { authorization: `Bearer ${accessToken}`, "content-length": "0", "content-range": `bytes */${upload.byteSize}` }, cache: "no-store" });
      if (status.status === 308) {
        const range = status.headers.get("range");
        const nextOffset = range ? Number(range.split("-").at(-1)) + 1 : 0;
        return NextResponse.json({ uploadId: upload.id, chunkSize: 4 * 1024 * 1024, nextOffset });
      }
      return NextResponse.json({ error: "The previous upload session is no longer available." }, { status: 409 });
    }

    const sessionUri = await createDriveResumableUpload({
      name: `${id}-${kind}-${name}`,
      mimeType,
      byteSize,
      parentId: getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID"),
    });
    const uploadId = createOpaqueUploadId();
    await db.insert(googleDriveUpload).values({
      id: uploadId,
      alumniId: id,
      kind: kind!,
      fileName: name,
      mimeType,
      byteSize,
      encryptedSessionUri: encryptDriveSecret(sessionUri),
      status: "uploading",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return NextResponse.json({ uploadId, chunkSize: 4 * 1024 * 1024, nextOffset: 0 });
  } catch (error) {
    console.error("Admin memory photo upload initiation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The memory photo upload could not be started." }, { status: 503 });
  }
}
