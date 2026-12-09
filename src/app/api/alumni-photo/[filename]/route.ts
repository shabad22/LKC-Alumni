import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { alumni } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isAllowedAdminEmail } from "@/lib/admin-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const imageTypes: Record<string, string> = {
  avif: "image/avif",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  const match = /^([a-z0-9][a-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp))$/i.exec(filename);
  if (!match) return new Response(null, { status: 404 });

  const storedPath = `/alumni-photos/${match[1]}`;
  const [publicProfile] = await db
    .select({ id: alumni.id })
    .from(alumni)
    .where(
      and(
        eq(alumni.photoUrl, storedPath),
        eq(alumni.status, "published"),
        eq(alumni.consentStatus, "granted"),
      ),
    )
    .limit(1);

  if (!publicProfile) {
    const [existingProfile] = await db
      .select({ id: alumni.id })
      .from(alumni)
      .where(eq(alumni.photoUrl, storedPath))
      .limit(1);
    if (!existingProfile) return new Response(null, { status: 404 });

    const session = await auth.api.getSession({ headers: await headers() });
    if (!session || !isAllowedAdminEmail(session.user.email)) {
      return new Response(null, { status: 404 });
    }
  }

  try {
    const image = await readFile(join(process.cwd(), "private", "alumni-photos", match[1]));
    const extension = match[1].split(".").pop()?.toLowerCase() ?? "";
    return new Response(new Uint8Array(image), {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Type": imageTypes[extension] ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
