"use server";

import { and, eq, gt, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db";
import { alumni, alumniMedia, googleDriveUpload } from "@/db/schema";
import { isAlumniPhotoUrl, isAlumniStatus, isConsentStatus, makeAlumniSlug } from "@/lib/alumni-validation";
import { getDriveFolderId, moveDriveFile, restoreDriveFileParents, restoreDriveFileVisibility, setDriveFilePublic, type DriveVisibilityChange } from "@/lib/google-drive";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin, requirePrimaryAdmin } from "@/lib/require-admin";

type MediaInput = { type: "video" | "audio"; url: string };
export type AlumniSaveState = { error?: string };
export type DeleteAlumniState = { error?: string; message?: string };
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
  const mobileNumber = readText(formData, "mobileNumber");
  const contactEmail = readText(formData, "contactEmail").toLowerCase();
  const photoUrl = readText(formData, "photoUrl");
  const journey = readText(formData, "journey");
  const sourceLabel = readText(formData, "sourceLabel");
  const sourceUrl = readText(formData, "sourceUrl");
  const mediaCaption = readText(formData, "mediaCaption");
  const status = readText(formData, "status");
  const consent = readText(formData, "consentStatus");

  if (!name || name.length > 200) throw new Error("Enter a name of up to 200 characters.");
  if (department.length > 200 || batchLabel.length > 80 || currentDesignation.length > 240 || organization.length > 240 || currentLocation.length > 240 || mobileNumber.length > 40 || contactEmail.length > 254) {
    throw new Error("One or more profile fields are longer than allowed.");
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    throw new Error("Enter a valid email address or leave the field blank.");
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
    mobileNumber: mobileNumber || null,
    contactEmail: contactEmail || null,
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
  const managed = current.filter((item) => item.mediaType !== "photo");
  const memoryPhotos = current.filter((item) => item.mediaType === "photo");
  const wantedKeys = new Set(items.map((item) => `${item.type}:${item.url}`));

  for (const item of managed) {
    const key = `${item.mediaType}:${item.mediaUrl}`;
    if (!wantedKeys.has(key)) {
      await tx.delete(alumniMedia).where(eq(alumniMedia.id, item.id));
    }
  }

  for (const [index, item] of items.entries()) {
    const existing = managed.find((candidate) => candidate.mediaType === item.type && candidate.mediaUrl === item.url);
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

  for (const photo of memoryPhotos) {
    await tx.update(alumniMedia).set({ status: recordStatus, updatedAt: new Date() }).where(eq(alumniMedia.id, photo.id));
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
        mobileNumber: values.mobileNumber,
        contactEmail: values.contactEmail,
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
  const admin = await requireAdmin();
  const isPrimaryAdmin = await isPrimaryAdminAccount(admin.id);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  let values: ReturnType<typeof readAlumniForm>;
  try {
    values = readAlumniForm(formData);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Check the profile fields and try again." };
  }
  const [existing] = await db.select({ id: alumni.id, status: alumni.status, sourceLabel: alumni.sourceLabel, photoUrl: alumni.photoUrl, photoDriveFileId: alumni.photoDriveFileId, submissionTokenExpiresAt: alumni.submissionTokenExpiresAt, publicationConsentGiven: alumni.publicationConsentGiven }).from(alumni).where(eq(alumni.id, id)).limit(1);
  if (!existing) notFound();
  if (existing.sourceLabel === "Public alumni submission") {
    const [activeUpload] = await db.select({ id: googleDriveUpload.id }).from(googleDriveUpload)
      .where(and(eq(googleDriveUpload.alumniId, id), eq(googleDriveUpload.status, "uploading"), gt(googleDriveUpload.expiresAt, new Date())))
      .limit(1);
    if (activeUpload) return { error: "This alumnus is still uploading media. Wait for the upload to finish before editing or publishing this record." };
  }
  if (!isPrimaryAdmin && existing.status === "archived") {
    return { error: "Secondary administrators can edit draft and published records; only the primary administrator can edit archived records." };
  }
  if (!isPrimaryAdmin && values.status === "archived") {
    return { error: "Secondary administrators can keep a draft or publish it; only the primary administrator can archive records." };
  }
  if (existing.submissionTokenExpiresAt && values.consentStatus === "granted" && !existing.publicationConsentGiven) {
    return { error: "This alumnus has not consented to public website publication. Obtain their consent before granting publication." };
  }

  const currentMedia = await db.select().from(alumniMedia).where(eq(alumniMedia.alumniId, id));
  const publicStatus = values.status === "published" && values.consentStatus === "granted";
  const hasDriveAssets = Boolean(existing.photoDriveFileId || currentMedia.some((item) => item.googleDriveFileId));
  const movedFiles: { id: string; parents: string[] }[] = [];
  const changedVisibility: { id: string; change: DriveVisibilityChange }[] = [];

  try {
    if (hasDriveAssets) {
      const pendingFolder = getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID");
      const photoTarget = publicStatus ? getDriveFolderId("GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID") : pendingFolder;
      const videoTarget = publicStatus ? getDriveFolderId("GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID") : pendingFolder;
      if (existing.photoDriveFileId) {
        const keepPhoto = values.photoUrl === existing.photoUrl;
        const publishPhoto = publicStatus && keepPhoto;
        const parents = await moveDriveFile(existing.photoDriveFileId, publishPhoto ? photoTarget : pendingFolder);
        if (parents) movedFiles.push({ id: existing.photoDriveFileId, parents });
        const visibility = await setDriveFilePublic(existing.photoDriveFileId, publishPhoto);
        if (visibility) changedVisibility.push({ id: existing.photoDriveFileId, change: visibility });
      }
      for (const item of currentMedia) {
        if (item.googleDriveFileId) {
          const remainsOnRecord = item.mediaType === "photo" || values.media.some((mediaItem) => mediaItem.url === item.mediaUrl);
          const publishMedia = publicStatus && remainsOnRecord;
          const target = publishMedia ? (item.mediaType === "audio" || item.mediaType === "video" ? videoTarget : photoTarget) : pendingFolder;
          const parents = await moveDriveFile(item.googleDriveFileId, target);
          if (parents) movedFiles.push({ id: item.googleDriveFileId, parents });
          const visibility = await setDriveFilePublic(item.googleDriveFileId, publishMedia);
          if (visibility) changedVisibility.push({ id: item.googleDriveFileId, change: visibility });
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
        mobileNumber: values.mobileNumber,
        contactEmail: values.contactEmail,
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
    for (const changed of changedVisibility.reverse()) {
      try {
        await restoreDriveFileVisibility(changed.id, changed.change);
      } catch (rollbackError) {
        console.error("Drive visibility rollback failed:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
      }
    }
    for (const moved of movedFiles.reverse()) {
      try {
        await restoreDriveFileParents(moved.id, moved.parents);
      } catch (rollbackError) {
        console.error("Drive media rollback failed:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
      }
    }
    console.error("Alumni record or media update failed:", error instanceof Error ? error.message : "Unknown error");
    return { error: `The record could not be updated: ${error instanceof Error ? error.message : "Unknown error"}` };
  }

  refreshAdminPaths(id);
  redirect(`/admin/alumni/${id}/preview`);
}

export async function deleteSelectedAlumni(
  _previous: DeleteAlumniState,
  formData: FormData,
): Promise<DeleteAlumniState> {
  await requirePrimaryAdmin();
  const submittedIds = formData.getAll("recordIds");
  if (!submittedIds.length) return { error: "Select at least one alumni record to delete." };
  if (submittedIds.length > 250 || submittedIds.some((value) => typeof value !== "string" || !/^[0-9a-f-]{36}$/i.test(value))) {
    return { error: "The selected record list is invalid. Refresh the page and select records again." };
  }
  const ids = [...new Set(submittedIds as string[])];
  const selected = await db.select({ id: alumni.id, photoDriveFileId: alumni.photoDriveFileId })
    .from(alumni)
    .where(inArray(alumni.id, ids));
  if (selected.length !== ids.length) {
    return { error: "Some selected profiles have changed. Refresh the list and try again." };
  }
  const media = await db.select({ googleDriveFileId: alumniMedia.googleDriveFileId })
    .from(alumniMedia)
    .where(inArray(alumniMedia.alumniId, ids));
  const driveFileIds = [...new Set([
    ...selected.map((record) => record.photoDriveFileId),
    ...media.map((item) => item.googleDriveFileId),
  ].filter((fileId): fileId is string => Boolean(fileId)))];
  const movedFiles: { id: string; parents: string[] }[] = [];

  let deleted: { id: string }[];
  try {
    if (driveFileIds.length) {
      const pendingFolder = getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID");
      for (const fileId of driveFileIds) {
        const parents = await moveDriveFile(fileId, pendingFolder);
        if (parents) movedFiles.push({ id: fileId, parents });
      }
    }
    deleted = await db.transaction(async (tx) => {
      const records = await tx.delete(alumni).where(inArray(alumni.id, ids)).returning({ id: alumni.id });
      if (records.length !== ids.length) throw new Error("One or more selected records changed during deletion.");
      return records;
    });
  } catch (error) {
    for (const moved of movedFiles.reverse()) {
      try {
        await restoreDriveFileParents(moved.id, moved.parents);
      } catch (rollbackError) {
        console.error("Drive media rollback failed during selected record removal:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
      }
    }
    console.error("Selected alumni removal failed:", error instanceof Error ? error.message : "Unknown error");
    return { error: "The selected profiles could not be deleted. Refresh and try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/alumni");
  revalidatePath("/alumni");
  revalidatePath("/");
  return {
    message: `Permanently deleted ${deleted.length} selected profile${deleted.length === 1 ? "" : "s"}. Uploaded Drive media, if any, was returned to Pending.`,
  };
}
