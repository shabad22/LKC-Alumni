"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { alumni, alumniMedia } from "@/db/schema";
import { isAlumniPhotoUrl, isAlumniStatus, isConsentStatus, makeAlumniSlug } from "@/lib/alumni-validation";
import { getDriveFolderId, moveDriveFile, restoreDriveFileParents } from "@/lib/google-drive";
import { requireAdmin, requirePrimaryAdmin } from "@/lib/require-admin";

type MediaInput = { type: "video" | "audio"; url: string };
export type AlumniSaveState = { error?: string };
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readMedia(formData: FormData, key: string): MediaInput[] {
  const type = key === "videoUrls" ? "video" : "audio";
  const value = readText(formData, key);
  const urls = value.split(/\r?\n/).map((url) => url.trim()).filter(Boolean);

  if (urls.length > 20) throw new Error(`Add no more than 20 ${type} links at a time.`);

  return urls.map((url) => {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error(`One of the ${type} links is not a valid URL.`);
    }
    if (parsed.protocol !== "https:" || !["drive.google.com", "docs.google.com", "drive.usercontent.google.com"].includes(parsed.hostname.toLowerCase())) {
      throw new Error(`Use secure Google Drive links for ${type} media.`);
    }
    return { type, url: parsed.toString() };
  });
}

function readAlumniForm(formData: FormData) {
  const name = readText(formData, "name");
  const department = readText(formData, "department");
  const batchLabel = readText(formData, "batchLabel");
  const currentDesignation = readText(formData, "currentDesignation");
  const organization = readText(formData, "organization");
  const currentLocation = readText(formData, "currentLocation");
  const photoUrl = readText(formData, "photoUrl");
  const journey = readText(formData, "journey");
  const sourceLabel = readText(formData, "sourceLabel");
  const sourceUrl = readText(formData, "sourceUrl");
  const mediaCaption = readText(formData, "mediaCaption");
  const status = readText(formData, "status");
  const consent = readText(formData, "consentStatus");

  if (!name || name.length > 200) throw new Error("Enter a name of up to 200 characters.");
  if (department.length > 200 || batchLabel.length > 80 || currentDesignation.length > 240 || organization.length > 240 || currentLocation.length > 240) {
    throw new Error("One or more profile fields are longer than allowed.");
  }
  if (journey.length > 10000 || mediaCaption.length > 2000 || sourceLabel.length > 200) {
    throw new Error("One or more profile text fields are longer than allowed.");
  }
  if (!isAlumniStatus(status)) throw new Error("Choose a valid publication status.");
  if (!isConsentStatus(consent)) throw new Error("Choose a valid consent status.");
  if (status === "published" && consent !== "granted") {
    throw new Error("Record consent before publishing an alumni profile.");
  }

  if (photoUrl) {
    if (!isAlumniPhotoUrl(photoUrl)) throw new Error("Use a secure Google Drive link or a bundled /alumni-photos/ image path for the photo.");
  }

  if (sourceUrl) {
    let parsed: URL;
    try {
      parsed = new URL(sourceUrl);
    } catch {
      throw new Error("Enter a valid source URL.");
    }
    if (parsed.protocol !== "https:") throw new Error("Use a secure HTTPS URL for the source.");
  }

  const media = [...readMedia(formData, "videoUrls"), ...readMedia(formData, "audioUrls")];
  const uniqueMedia = [...new Map(media.map((item) => [`${item.type}:${item.url}`, item])).values()];

  return {
    name,
    department: department || null,
    batchLabel: batchLabel || null,
    currentDesignation: currentDesignation || null,
    organization: organization || null,
    currentLocation: currentLocation || null,
    photoUrl: photoUrl || null,
    journey: journey || null,
    sourceLabel: sourceLabel || null,
    sourceUrl: sourceUrl || null,
    mediaCaption: mediaCaption || null,
    status,
    consentStatus: consent,
    featured: formData.get("featured") === "true",
    media: uniqueMedia,
  };
}

async function getUniqueSlug(name: string, batchLabel: string | null) {
  const base = makeAlumniSlug(name, batchLabel);
  let slug = base;
  let suffix = 2;
  while (true) {
    const [existing] = await db.select({ id: alumni.id }).from(alumni).where(eq(alumni.slug, slug)).limit(1);
    if (!existing) return slug;
    slug = `${base}-${suffix++}`;
  }
}

async function syncMedia(
  tx: Transaction,
  alumniId: string,
  items: MediaInput[],
  caption: string | null,
  recordStatus: "draft" | "published" | "archived",
) {
  const current = await tx.select().from(alumniMedia).where(eq(alumniMedia.alumniId, alumniId));
  const wantedKeys = new Set(items.map((item) => `${item.type}:${item.url}`));

  for (const item of current) {
    const key = `${item.mediaType}:${item.mediaUrl}`;
    if (!wantedKeys.has(key)) {
      await tx.delete(alumniMedia).where(eq(alumniMedia.id, item.id));
    }
  }

  for (const [index, item] of items.entries()) {
    const existing = current.find((candidate) => candidate.mediaType === item.type && candidate.mediaUrl === item.url);
    if (existing) {
      await tx.update(alumniMedia).set({
        caption: caption ?? existing.caption,
        status: recordStatus,
        displayOrder: index,
        updatedAt: new Date(),
      }).where(eq(alumniMedia.id, existing.id));
    } else {
      await tx.insert(alumniMedia).values({
        alumniId,
        mediaType: item.type,
        title: `${item.type === "video" ? "Video" : "Audio"} ${index + 1}`,
        caption,
        mediaUrl: item.url,
        displayOrder: index,
        status: recordStatus,
      });
    }
  }
}

function refreshAdminPaths(id?: string) {
  revalidatePath("/");
  revalidatePath("/alumni");
  revalidatePath("/admin");
  revalidatePath("/admin/alumni");
  if (id) {
    revalidatePath(`/admin/alumni/${id}`);
    revalidatePath(`/admin/alumni/${id}/preview`);
  }
}

export async function createAlumni(_previous: AlumniSaveState, formData: FormData): Promise<AlumniSaveState> {
  await requireAdmin();
  let values: ReturnType<typeof readAlumniForm>;
  try {
    values = readAlumniForm(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Check the profile fields and try again." };
  }
  const slug = await getUniqueSlug(values.name, values.batchLabel);
  const publishedAt = values.status === "published" ? new Date() : null;

  let created: { id: string };
  try {
    created = await db.transaction(async (tx) => {
      const [record] = await tx.insert(alumni).values({
        name: values.name,
        slug,
        department: values.department,
        batchLabel: values.batchLabel,
        currentDesignation: values.currentDesignation,
        organization: values.organization,
        currentLocation: values.currentLocation,
        photoUrl: values.photoUrl,
        journey: values.journey,
        sourceLabel: values.sourceLabel,
        sourceUrl: values.sourceUrl,
        status: values.status,
        consentStatus: values.consentStatus,
        featured: values.featured,
        publishedAt,
      }).returning({ id: alumni.id });

      await syncMedia(tx, record.id, values.media, values.mediaCaption, values.status);
      return record;
    });
  } catch {
    return { error: "The record could not be saved. Check the fields and database connection, then try again." };
  }

  refreshAdminPaths(created.id);
  redirect(`/admin/alumni/${created.id}/preview`);
}

export async function updateAlumni(id: string, _previous: AlumniSaveState, formData: FormData): Promise<AlumniSaveState> {
  await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let values: ReturnType<typeof readAlumniForm>;
  try {
    values = readAlumniForm(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Check the profile fields and try again." };
  }
  const [existing] = await db.select({ id: alumni.id, photoUrl: alumni.photoUrl, photoDriveFileId: alumni.photoDriveFileId, submissionTokenExpiresAt: alumni.submissionTokenExpiresAt, publicationConsentGiven: alumni.publicationConsentGiven }).from(alumni).where(eq(alumni.id, id)).limit(1);
  if (!existing) notFound();
  if (existing.submissionTokenExpiresAt && values.consentStatus === "granted" && !existing.publicationConsentGiven) {
    return { error: "This alumnus has not consented to public website publication. Obtain their consent before granting publication." };
  }

  const currentMedia = await db.select().from(alumniMedia).where(eq(alumniMedia.alumniId, id));
  const publicStatus = values.status === "published" && values.consentStatus === "granted";
  const hasDriveAssets = Boolean(existing.photoDriveFileId || currentMedia.some((item) => item.googleDriveFileId));
  const movedFiles: { id: string; parents: string[] }[] = [];

  try {
    if (hasDriveAssets) {
      const pendingFolder = getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID");
      const photoTarget = publicStatus ? getDriveFolderId("GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID") : pendingFolder;
      const videoTarget = publicStatus ? getDriveFolderId("GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID") : pendingFolder;
      if (existing.photoDriveFileId) {
        const keepPhoto = values.photoUrl === existing.photoUrl;
        const parents = await moveDriveFile(existing.photoDriveFileId, publicStatus && keepPhoto ? photoTarget : pendingFolder);
        if (parents) movedFiles.push({ id: existing.photoDriveFileId, parents });
      }
      for (const item of currentMedia) {
        if (item.googleDriveFileId) {
          const remainsOnRecord = values.media.some((mediaItem) => mediaItem.url === item.mediaUrl);
          const target = publicStatus && remainsOnRecord ? (item.mediaType === "video" ? videoTarget : photoTarget) : pendingFolder;
          const parents = await moveDriveFile(item.googleDriveFileId, target);
          if (parents) movedFiles.push({ id: item.googleDriveFileId, parents });
        }
      }
    }
    await db.transaction(async (tx) => {
      await tx.update(alumni).set({
        name: values.name,
        department: values.department,
        batchLabel: values.batchLabel,
        currentDesignation: values.currentDesignation,
        organization: values.organization,
        currentLocation: values.currentLocation,
        photoUrl: values.photoUrl,
        photoDriveFileId: values.photoUrl === existing.photoUrl ? existing.photoDriveFileId : null,
        journey: values.journey,
        sourceLabel: values.sourceLabel,
        sourceUrl: values.sourceUrl,
        status: values.status,
        consentStatus: values.consentStatus,
        featured: values.featured,
        publishedAt: values.status === "published" ? new Date() : null,
        updatedAt: new Date(),
      }).where(eq(alumni.id, id));

      await syncMedia(tx, id, values.media, values.mediaCaption, values.status);
    });
  } catch (error) {
    for (const moved of movedFiles.reverse()) {
      try {
        await restoreDriveFileParents(moved.id, moved.parents);
      } catch (rollbackError) {
        console.error("Drive media rollback failed:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
      }
    }
    console.error("Alumni record or media update failed:", error instanceof Error ? error.message : "Unknown error");
    return { error: "The record could not be updated. Check the database and Google Drive connection, folder IDs, and access permissions." };
  }

  refreshAdminPaths(id);
  redirect(`/admin/alumni/${id}/preview`);
}

export async function deleteAlumni(id: string, _formData: FormData) {
  await requirePrimaryAdmin();
  void _formData;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [record] = await db.select({ photoDriveFileId: alumni.photoDriveFileId }).from(alumni).where(eq(alumni.id, id)).limit(1);
  const media = await db.select({ googleDriveFileId: alumniMedia.googleDriveFileId }).from(alumniMedia).where(eq(alumniMedia.alumniId, id));
  const pendingFolder = record?.photoDriveFileId || media.some((item) => item.googleDriveFileId)
    ? getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID")
    : null;
  if (pendingFolder) {
    const movedFiles: { id: string; parents: string[] }[] = [];
    try {
      if (record?.photoDriveFileId) {
        const parents = await moveDriveFile(record.photoDriveFileId, pendingFolder);
        if (parents) movedFiles.push({ id: record.photoDriveFileId, parents });
      }
      for (const item of media) {
        if (!item.googleDriveFileId) continue;
        const parents = await moveDriveFile(item.googleDriveFileId, pendingFolder);
        if (parents) movedFiles.push({ id: item.googleDriveFileId, parents });
      }
    } catch {
      for (const moved of movedFiles.reverse()) {
        try {
          await restoreDriveFileParents(moved.id, moved.parents);
        } catch (rollbackError) {
          console.error("Drive media rollback failed during record removal:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
        }
      }
      redirect(`/admin/alumni/${id}?error=drive-move`);
    }
  }
  await db.delete(alumni).where(eq(alumni.id, id));
  refreshAdminPaths(id);
  redirect("/admin/alumni");
}
