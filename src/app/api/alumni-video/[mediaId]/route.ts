import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { alumni, alumniMedia } from "@/db/schema";
import { driveApiFetch } from "@/lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function driveIdFromUrl(value: string) {
  try {
    const url = new URL(value);
    if (!["drive.google.com", "docs.google.com", "drive.usercontent.google.com"].includes(url.hostname.toLowerCase())) return null;
    return url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get("id");
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ mediaId: string }> }) {
  const { mediaId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(mediaId)) return NextResponse.json({ error: "Video not found." }, { status: 404 });

  const [media] = await db
    .select({ fileId: alumniMedia.googleDriveFileId, mediaUrl: alumniMedia.mediaUrl })
    .from(alumniMedia)
    .innerJoin(alumni, eq(alumniMedia.alumniId, alumni.id))
    .where(and(
      eq(alumniMedia.id, mediaId),
      eq(alumniMedia.mediaType, "video"),
      eq(alumniMedia.status, "published"),
      eq(alumni.status, "published"),
      eq(alumni.consentStatus, "granted"),
    ))
    .limit(1);
  if (!media) return NextResponse.json({ error: "Video not found." }, { status: 404 });

  const fileId = media.fileId || driveIdFromUrl(media.mediaUrl);
  if (!fileId) return NextResponse.json({ error: "Video stream is unavailable." }, { status: 404 });

  try {
    const range = request.headers.get("range");
    const upstream = await driveApiFetch(`/files/${encodeURIComponent(fileId)}?alt=media`, {
      headers: range ? { range } : undefined,
    });
    if (!upstream.ok && upstream.status !== 206) {
      console.error("Published alumni video stream failed:", upstream.status);
      return NextResponse.json({ error: "Video playback is temporarily unavailable." }, { status: 502 });
    }

    const headers = new Headers({
      "accept-ranges": upstream.headers.get("accept-ranges") ?? "bytes",
      "cache-control": "public, max-age=300, s-maxage=300",
      "content-type": upstream.headers.get("content-type") ?? "video/mp4",
      "x-content-type-options": "nosniff",
    });
    for (const header of ["content-length", "content-range"]) {
      const value = upstream.headers.get(header);
      if (value) headers.set(header, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (error) {
    console.error("Published alumni video stream request failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Video playback is temporarily unavailable." }, { status: 502 });
  }
}
