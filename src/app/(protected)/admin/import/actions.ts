"use server";

import { parse } from "csv-parse/sync";
import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import readXlsxFile from "read-excel-file/node";
import { db } from "@/db";
import { alumni, alumniMedia } from "@/db/schema";
import { getAlumniIdentityIndex } from "@/lib/alumni-data";
import {
  isAlumniPhotoUrl,
  isGoogleDriveUrl,
  makeAlumniSlug,
  normalizeAlumniIdentity,
} from "@/lib/alumni-validation";
import { requireAdmin, requirePrimaryAdmin } from "@/lib/require-admin";
import { getDriveFolderId, moveDriveFile, restoreDriveFileParents } from "@/lib/google-drive";

const MAX_CSV_BYTES = 400_000;
const MAX_SPREADSHEET_BYTES = 4_000_000;
const MAX_CSV_ROWS = 1000;
const expectedHeaders = ["S No.", "Name", "Batch Year", "Department", "Location", "Designation", "Video Link", "Photo Link"];
const optionalHeaders = ["S No.", "Batch Year", "Department", "Location", "Designation", "Video Link", "Photo Link", "Journey", "Source", "Source URL"];

type CsvRow = {
  rowNumber: number;
  sourceRowNumber: number | null;
  name: string;
  batchLabel: string;
  department: string;
  location: string;
  designation: string;
  videoLink: string;
  photoLink: string;
  journey: string;
  sourceLabel: string;
  sourceUrl: string;
  errors: string[];
  warnings: string[];
  duplicate: "existing" | "in-file" | null;
};

export type ImportPreviewState = {
  error?: string;
  csvText?: string;
  rows?: CsvRow[];
  missingHeaders?: string[];
  duplicateCount?: number;
  validCount?: number;
};

export type ImportResultState = {
  error?: string;
  message?: string;
  imported?: number;
  updated?: number;
  skipped?: number;
  invalid?: number;
};

export type DeleteImportedState = { error?: string; message?: string };

type RawCsvRecord = Record<string, string | undefined>;

function isSecureWebUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function parseCsv(csvText: string) {
  if (!csvText.trim()) throw new Error("The selected CSV file is empty.");
  if (Buffer.byteLength(csvText, "utf8") > MAX_CSV_BYTES) {
    throw new Error("CSV files must be 400 KB or smaller. Split larger sheets into smaller files.");
  }

  let records: RawCsvRecord[];
  try {
    records = parse(csvText, {
      bom: true,
      columns: (header: string[]) => header.map((value) => value.trim()),
      max_record_size: 50_000,
      relax_column_count: true,
      skip_empty_lines: true,
      trim: true,
    }) as RawCsvRecord[];
  } catch {
    throw new Error("The CSV could not be parsed. Check its quotes and column separators, then try again.");
  }

  if (records.length > MAX_CSV_ROWS) throw new Error(`Import up to ${MAX_CSV_ROWS} rows at a time.`);
  if (records.length === 0) throw new Error("The CSV has a header row but no alumni records.");

  const headers = Object.keys(records[0]);
  const missingHeaders = expectedHeaders.filter((header) => !headers.includes(header));
  if (!headers.includes("Name")) throw new Error("The CSV must include a `Name` column.");

  const seenInFile = new Set<string>();
  const rows: CsvRow[] = records.map((record, index) => {
    const name = record.Name?.trim() ?? "";
    const batchLabel = record["Batch Year"]?.trim() ?? "";
    const department = record.Department?.trim() ?? "";
    const location = record.Location?.trim() ?? "";
    const designation = record.Designation?.trim() ?? "";
    const videoLink = record["Video Link"]?.trim() ?? "";
    const photoLink = record["Photo Link"]?.trim() ?? "";
    const journey = record.Journey?.trim() ?? "";
    const sourceLabel = record.Source?.trim() ?? "";
    const sourceUrl = record["Source URL"]?.trim() ?? "";
    const sourceSerial = Number.parseInt(record["S No."]?.trim() ?? "", 10);
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!name) errors.push("Name is required.");
    if (name.length > 200) errors.push("Name exceeds 200 characters.");
    if (batchLabel.length > 80) errors.push("Batch Year exceeds 80 characters.");
    if (department.length > 200) errors.push("Department exceeds 200 characters.");
    if (designation.length > 240) errors.push("Designation exceeds 240 characters.");
    if (location.length > 240) errors.push("Location exceeds 240 characters.");
    if (videoLink && !isGoogleDriveUrl(videoLink)) errors.push("Video Link must be a secure Google Drive URL.");
    if (photoLink && !isAlumniPhotoUrl(photoLink)) errors.push("Photo Link must be a secure Google Drive URL or a bundled /alumni-photos/ image path.");
    if (journey.length > 10000) errors.push("Journey exceeds 10,000 characters.");
    if (sourceLabel.length > 200) errors.push("Source exceeds 200 characters.");
    if (sourceUrl && !isSecureWebUrl(sourceUrl)) errors.push("Source URL must be a secure HTTPS URL.");

    if (!batchLabel) warnings.push("Batch Year is blank.");
    if (!department) warnings.push("Department is blank.");
    if (!designation) warnings.push("Designation is blank.");
    if (!location) warnings.push("Location is blank.");

    const key = normalizeAlumniIdentity(name, batchLabel);
    let duplicate: CsvRow["duplicate"] = null;
    if (name && seenInFile.has(key)) duplicate = "in-file";
    if (name) seenInFile.add(key);

    return {
      rowNumber: index + 2,
      sourceRowNumber: Number.isInteger(sourceSerial) && sourceSerial > 0 ? sourceSerial : index + 2,
      name,
      batchLabel,
      department,
      location,
      designation,
      videoLink,
      photoLink,
      journey,
      sourceLabel,
      sourceUrl,
      errors,
      warnings,
      duplicate,
    };
  });

  return { rows, missingHeaders: optionalHeaders.filter((header) => missingHeaders.includes(header)) };
}

function quoteCsvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

async function readSpreadsheet(file: File) {
  if (file.size > MAX_SPREADSHEET_BYTES) {
    throw new Error("Spreadsheet files must be 4 MB or smaller.");
  }

  if (file.name.toLowerCase().endsWith(".csv")) {
    if (file.size > MAX_CSV_BYTES) throw new Error("CSV files must be 400 KB or smaller.");
    return file.text();
  }

  if (!/\.xlsx$/i.test(file.name)) {
    throw new Error("Choose a .csv or Excel .xlsx file.");
  }

  let sheets;
  try {
    sheets = await readXlsxFile(Buffer.from(await file.arrayBuffer()), { dateFormat: "yyyy-mm-dd", trim: true });
  } catch {
    throw new Error("This Excel workbook could not be read. Save it as .xlsx and try again.");
  }

  const firstSheet = sheets[0]?.data;
  if (!firstSheet?.length) throw new Error("The Excel workbook’s first sheet is empty.");
  if (firstSheet.length - 1 > MAX_CSV_ROWS) throw new Error(`Import up to ${MAX_CSV_ROWS} rows at a time.`);

  const csvText = firstSheet.map((row) => row.map((cell) => {
    if (cell === null) return "";
    const value = cell instanceof Date ? cell.toISOString().slice(0, 10) : String(cell);
    return quoteCsvCell(value);
  }).join(",")).join("\n");

  if (Buffer.byteLength(csvText, "utf8") > MAX_CSV_BYTES) {
    throw new Error("The spreadsheet contains more than 400 KB of import data. Split it into smaller files.");
  }
  return csvText;
}

async function attachExistingDuplicates(rows: CsvRow[]) {
  const { identities } = await getAlumniIdentityIndex();
  const seen = new Set<string>();

  return rows.map((row) => {
    if (!row.name) return row;
    const key = normalizeAlumniIdentity(row.name, row.batchLabel);
    if (seen.has(key)) return { ...row, duplicate: "in-file" as const };
    seen.add(key);
    if (identities.has(key)) return { ...row, duplicate: "existing" as const };
    return row;
  });
}

export async function previewAlumniCsv(
  _previous: ImportPreviewState,
  formData: FormData,
): Promise<ImportPreviewState> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a CSV or Excel file first." };

  try {
    const csvText = await readSpreadsheet(file);
    const parsed = parseCsv(csvText);
    const rows = await attachExistingDuplicates(parsed.rows);
    return {
      csvText,
      rows,
      missingHeaders: parsed.missingHeaders,
      duplicateCount: rows.filter((row) => row.duplicate !== null).length,
      validCount: rows.filter((row) => row.errors.length === 0).length,
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not preview this CSV." };
  }
}

export async function importAlumniCsv(
  _previous: ImportResultState,
  formData: FormData,
): Promise<ImportResultState> {
  await requireAdmin();

  const csvText = formData.get("csvText");
  const duplicatePolicy = formData.get("duplicatePolicy");
  if (typeof csvText !== "string") return { error: "Preview a CSV before importing it." };
  if (!(["skip", "update", "separate"] as const).some((policy) => policy === duplicatePolicy)) {
    return { error: "Choose how duplicate alumni records should be handled." };
  }

  let rows: CsvRow[];
  try {
    rows = parseCsv(csvText).rows;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not re-read the CSV." };
  }

  const policy = duplicatePolicy as "skip" | "update" | "separate";
  const { rows: existingRows, identities } = await getAlumniIdentityIndex();
  const usedSlugs = new Set(existingRows.map((row) => row.slug));
  let imported = 0;
  let updated = 0;
  let skipped = 0;
  let invalid = 0;

  await db.transaction(async (tx) => {
    for (const row of rows) {
      if (row.errors.length > 0) {
        invalid += 1;
        continue;
      }

      const key = normalizeAlumniIdentity(row.name, row.batchLabel);
      const duplicate = identities.get(key);
      if (duplicate && policy === "skip") {
        skipped += 1;
        continue;
      }

      if (duplicate && policy === "update") {
        const updates = {
          ...(row.department ? { department: row.department } : {}),
          ...(row.batchLabel ? { batchLabel: row.batchLabel } : {}),
          ...(row.location ? { currentLocation: row.location } : {}),
          ...(row.designation ? { currentDesignation: row.designation } : {}),
          ...(row.photoLink ? { photoUrl: row.photoLink } : {}),
          ...(row.journey ? { journey: row.journey } : {}),
          ...(row.sourceLabel ? { sourceLabel: row.sourceLabel } : {}),
          ...(row.sourceUrl ? { sourceUrl: row.sourceUrl } : {}),
          sourceRowNumber: row.sourceRowNumber,
          updatedAt: new Date(),
        };
        await tx.update(alumni).set(updates).where(eq(alumni.id, duplicate.id));

        if (row.videoLink) {
          const [mediaMatch] = await tx
            .select({ id: alumniMedia.id })
            .from(alumniMedia)
            .where(and(eq(alumniMedia.alumniId, duplicate.id), eq(alumniMedia.mediaUrl, row.videoLink)))
            .limit(1);
          if (!mediaMatch) {
            await tx.insert(alumniMedia).values({
              alumniId: duplicate.id,
              mediaType: "video",
              title: "Alumni video",
              mediaUrl: row.videoLink,
              status: "draft",
            });
          }
        }
        updated += 1;
        continue;
      }

      const baseSlug = makeAlumniSlug(row.name, row.batchLabel);
      let slug = baseSlug;
      let suffix = 2;
      while (usedSlugs.has(slug)) slug = `${baseSlug}-${suffix++}`;
      usedSlugs.add(slug);

      const [created] = await tx.insert(alumni).values({
        sourceRowNumber: row.sourceRowNumber,
        name: row.name,
        slug,
        batchLabel: row.batchLabel || null,
        department: row.department || null,
        currentLocation: row.location || null,
        currentDesignation: row.designation || null,
        photoUrl: row.photoLink || null,
        journey: row.journey || null,
        sourceLabel: row.sourceLabel || null,
        sourceUrl: row.sourceUrl || null,
        status: "draft",
        consentStatus: "pending",
      }).returning({ id: alumni.id, name: alumni.name, batchLabel: alumni.batchLabel, slug: alumni.slug });

      if (row.videoLink) {
        await tx.insert(alumniMedia).values({
          alumniId: created.id,
          mediaType: "video",
          title: "Alumni video",
          mediaUrl: row.videoLink,
          status: "draft",
        });
      }

      identities.set(key, created);
      imported += 1;
    }
  });

  revalidatePath("/admin");
  revalidatePath("/admin/alumni");
  return {
    imported,
    updated,
    skipped,
    invalid,
    message: `Import complete: ${imported} created, ${updated} updated, ${skipped} skipped, ${invalid} invalid. New records remain drafts.`,
  };
}

export async function deleteImportedAlumni(
  _previous: DeleteImportedState,
  formData: FormData,
): Promise<DeleteImportedState> {
  await requirePrimaryAdmin();
  const submittedIds = formData.getAll("recordIds");
  if (submittedIds.length === 0) return { error: "Select at least one imported profile to delete." };
  if (submittedIds.length > 10_000 || submittedIds.some((id) => typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id))) {
    return { error: "The selected profile list is invalid. Refresh the page and select the records again." };
  }
  const ids = [...new Set(submittedIds as string[])];
  const selected = await db.select({ id: alumni.id, photoDriveFileId: alumni.photoDriveFileId })
    .from(alumni)
    .where(and(inArray(alumni.id, ids), isNotNull(alumni.sourceRowNumber)));
  if (selected.length !== ids.length) {
    return { error: "Some selected profiles have changed or are no longer eligible. Refresh the page and try again." };
  }

  const selectedMedia = await db.select({ googleDriveFileId: alumniMedia.googleDriveFileId })
    .from(alumniMedia)
    .where(inArray(alumniMedia.alumniId, ids));
  const driveFileIds = [...new Set([
    ...selected.map((record) => record.photoDriveFileId),
    ...selectedMedia.map((media) => media.googleDriveFileId),
  ].filter((id): id is string => Boolean(id)))];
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
      const records = await tx.delete(alumni)
        .where(and(inArray(alumni.id, ids), isNotNull(alumni.sourceRowNumber)))
        .returning({ id: alumni.id });
      if (records.length !== ids.length) throw new Error("The selected profiles changed during deletion.");
      return records;
    });
  } catch (error) {
    for (const moved of movedFiles.reverse()) {
      try {
        await restoreDriveFileParents(moved.id, moved.parents);
      } catch (rollbackError) {
        console.error("Drive media rollback failed during bulk profile removal:", rollbackError instanceof Error ? rollbackError.message : "Unknown error");
      }
    }
    console.error("Bulk alumni removal failed:", error instanceof Error ? error.message : "Unknown error");
    return { error: "The selected profiles could not be deleted. No profile changes were saved; refresh and try again." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/alumni");
  revalidatePath("/admin/import");
  revalidatePath("/alumni");
  revalidatePath("/");
  return {
    message: `Deleted ${deleted.length} selected spreadsheet profile${deleted.length === 1 ? "" : "s"}. Any uploaded Drive media was returned to the Pending folder.`,
  };
}
