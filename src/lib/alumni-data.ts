import "server-only";

import { and, asc, count, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { alumni, alumniMedia } from "@/db/schema";
import { normalizeAlumniIdentity, type AlumniStatus } from "@/lib/alumni-validation";

export async function getAlumniRecords(options: {
  query?: string;
  status?: "all" | AlumniStatus;
} = {}) {
  const conditions = [];
  const query = options.query?.trim();

  if (query) {
    const pattern = `%${query.replace(/[%_]/g, "\\$&")}%`;
    const searchCondition = or(
      ilike(alumni.name, pattern),
      ilike(alumni.department, pattern),
      ilike(alumni.batchLabel, pattern),
      ilike(alumni.currentDesignation, pattern),
      ilike(alumni.currentLocation, pattern),
    );

    if (searchCondition) conditions.push(searchCondition);
  }

  if (options.status && options.status !== "all") {
    conditions.push(eq(alumni.status, options.status));
  }

  return db
    .select({
      id: alumni.id,
      name: alumni.name,
      slug: alumni.slug,
      department: alumni.department,
      batchLabel: alumni.batchLabel,
      currentDesignation: alumni.currentDesignation,
      currentLocation: alumni.currentLocation,
      status: alumni.status,
      consentStatus: alumni.consentStatus,
      updatedAt: alumni.updatedAt,
    })
    .from(alumni)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(alumni.name))
    .limit(250);
}

export type AdminAlumniRecord = Awaited<ReturnType<typeof getAlumniRecords>>[number];

export async function getPublishedAlumniRecords(limit = 6) {
  return db
    .select({
      id: alumni.id,
      name: alumni.name,
      slug: alumni.slug,
      photoUrl: alumni.photoUrl,
      department: alumni.department,
      batchLabel: alumni.batchLabel,
      currentDesignation: alumni.currentDesignation,
      organization: alumni.organization,
      currentLocation: alumni.currentLocation,
      journey: alumni.journey,
      featured: alumni.featured,
      publishedAt: alumni.publishedAt,
    })
    .from(alumni)
    .where(and(eq(alumni.status, "published"), eq(alumni.consentStatus, "granted")))
    .orderBy(desc(alumni.featured), desc(alumni.publishedAt), asc(alumni.name))
    .limit(limit);
}

export async function getPublishedAlumniRecord(slug: string) {
  const [record] = await db
    .select()
    .from(alumni)
    .where(
      and(
        eq(alumni.slug, slug),
        eq(alumni.status, "published"),
        eq(alumni.consentStatus, "granted"),
      ),
    )
    .limit(1);

  if (!record) return null;

  const media = await db
    .select()
    .from(alumniMedia)
    .where(and(eq(alumniMedia.alumniId, record.id), eq(alumniMedia.status, "published")))
    .orderBy(asc(alumniMedia.displayOrder), asc(alumniMedia.createdAt));

  return { ...record, media };
}

export async function getPublishedAlumniMemoryPhotos() {
  try {
    return await db
      .select({
        id: alumniMedia.id,
        mediaUrl: alumniMedia.mediaUrl,
        caption: alumniMedia.caption,
        name: alumni.name,
        slug: alumni.slug,
        department: alumni.department,
        batchLabel: alumni.batchLabel,
      })
      .from(alumniMedia)
      .innerJoin(alumni, eq(alumniMedia.alumniId, alumni.id))
      .where(and(
        eq(alumniMedia.mediaType, "photo"),
        eq(alumniMedia.status, "published"),
        eq(alumni.status, "published"),
        eq(alumni.consentStatus, "granted"),
      ))
      .orderBy(asc(alumni.department), asc(alumni.batchLabel), asc(alumni.name), asc(alumniMedia.displayOrder));
  } catch (error) {
    // Older databases may not yet include the additive `photo` enum migration.
    // Keep the rest of the Alumni directory available until that migration runs.
    if (hasPostgresErrorCode(error, "22P02")) return [];
    throw error;
  }
}

function hasPostgresErrorCode(error: unknown, code: string): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: unknown; cause?: unknown };
  return candidate.code === code || hasPostgresErrorCode(candidate.cause, code);
}

export async function getAlumniRecord(id: string) {
  const [record] = await db.select().from(alumni).where(eq(alumni.id, id)).limit(1);
  if (!record) return null;

  const media = await db
    .select()
    .from(alumniMedia)
    .where(eq(alumniMedia.alumniId, id))
    .orderBy(asc(alumniMedia.displayOrder), asc(alumniMedia.createdAt));

  return { ...record, media };
}

export async function getAlumniStatusCounts() {
  const rows = await db
    .select({ status: alumni.status, total: count() })
    .from(alumni)
    .groupBy(alumni.status);

  return rows.reduce(
    (totals, row) => {
      totals[row.status] = row.total;
      return totals;
    },
    { draft: 0, published: 0, archived: 0 } as Record<AlumniStatus, number>,
  );
}

export async function getAlumniIdentityIndex() {
  const rows = await db
    .select({ id: alumni.id, name: alumni.name, batchLabel: alumni.batchLabel, slug: alumni.slug })
    .from(alumni);

  const identities = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    const key = normalizeAlumniIdentity(row.name, row.batchLabel);
    if (!identities.has(key)) identities.set(key, row);
  }
  return { rows, identities };
}
