import { asc } from "drizzle-orm";
import { strToU8, zipSync } from "fflate";
import { db } from "@/db";
import { alumni, alumniMedia } from "@/db/schema";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CellValue = string | number | boolean | null | undefined;

type SheetData = {
  name: string;
  headers: string[];
  widths: number[];
  rows: CellValue[][];
};

function columnName(column: number) {
  let current = column;
  let name = "";
  while (current > 0) {
    const remainder = (current - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    current = Math.floor((current - 1) / 26);
  }
  return name;
}

function xmlEscape(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function cellXml(value: CellValue, reference: string, header: boolean) {
  const style = header ? ' s="1"' : "";
  if (value === null || value === undefined) return "";
  if (typeof value === "number" && Number.isFinite(value)) {
    return `<c r="${reference}"${style}><v>${value}</v></c>`;
  }
  if (typeof value === "boolean") {
    return `<c r="${reference}" t="b"${style}><v>${value ? 1 : 0}</v></c>`;
  }
  return `<c r="${reference}" t="inlineStr"${style}><is><t xml:space="preserve">${xmlEscape(String(value))}</t></is></c>`;
}

function worksheetXml(sheet: SheetData) {
  const rows = [sheet.headers, ...sheet.rows];
  const lastRow = Math.max(rows.length, 1);
  const lastColumn = columnName(sheet.headers.length);
  const columns = sheet.widths.map((width, index) => {
    const column = index + 1;
    return `<col min="${column}" max="${column}" width="${width}" customWidth="1"/>`;
  }).join("");
  const rowXml = rows.map((values, rowIndex) => {
    const rowNumber = rowIndex + 1;
    const cells = values.map((value, cellIndex) => cellXml(value, `${columnName(cellIndex + 1)}${rowNumber}`, rowIndex === 0)).join("");
    const height = rowIndex === 0 ? ' ht="28" customHeight="1"' : "";
    return `<row r="${rowNumber}"${height}>${cells}</row>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${lastColumn}${lastRow}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${columns}</cols><sheetData>${rowXml}</sheetData><autoFilter ref="A1:${lastColumn}${lastRow}"/></worksheet>`;
}

function createXlsx(sheets: SheetData[]) {
  const sheetOverrides = sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  const workbookSheets = sheets.map((sheet, index) => `<sheet name="${xmlEscape(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("");
  const workbookRelationships = sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join("");
  const files: Record<string, Uint8Array> = {
    "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheetOverrides}</Types>`),
    "_rels/.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    "xl/workbook.xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${workbookSheets}</sheets><calcPr calcId="191029"/></workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${workbookRelationships}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
    "xl/styles.xml": strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><color theme="1"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF073D5C"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`),
  };
  sheets.forEach((sheet, index) => {
    files[`xl/worksheets/sheet${index + 1}.xml`] = strToU8(worksheetXml(sheet));
  });
  return zipSync(files, { level: 6 });
}

function asText(value: Date | null | undefined) {
  return value ? value.toISOString() : "";
}

export async function GET() {
  const admin = await requireAdmin();
  if (!await isPrimaryAdminAccount(admin.id)) {
    return new Response("Only the primary admin can download alumni backups.", {
      status: 403,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const [records, media] = await Promise.all([
    db.select().from(alumni).orderBy(asc(alumni.name), asc(alumni.batchLabel)),
    db.select().from(alumniMedia).orderBy(asc(alumniMedia.alumniId), asc(alumniMedia.displayOrder), asc(alumniMedia.createdAt)),
  ]);

  const mediaByAlumni = new Map<string, typeof media>();
  for (const item of media) {
    const items = mediaByAlumni.get(item.alumniId) ?? [];
    items.push(item);
    mediaByAlumni.set(item.alumniId, items);
  }
  const recordNames = new Map(records.map((record) => [record.id, record.name]));

  const alumniHeaders = [
    "Record ID", "Profile slug", "Name", "Study period at LKC", "Department", "Designation", "Organization", "Location", "Mobile number", "Email address", "Story / journey", "Photo URL", "Photo Drive file ID", "Video URL(s)", "Source", "Source URL", "Publication status", "Consent status", "Publication consent", "Featured", "Published at", "Created at", "Updated at", "Import source row",
  ];
  const alumniRows: CellValue[][] = records.map((record) => {
    const recordMedia = mediaByAlumni.get(record.id) ?? [];
    return [
      record.id,
      record.slug,
      record.name,
      record.batchLabel,
      record.department,
      record.currentDesignation,
      record.organization,
      record.currentLocation,
      record.mobileNumber,
      record.contactEmail,
      record.journey,
      record.photoUrl,
      record.photoDriveFileId,
      recordMedia.filter((item) => item.mediaType === "video").map((item) => item.mediaUrl).join("\n"),
      record.sourceLabel,
      record.sourceUrl,
      record.status,
      record.consentStatus,
      record.publicationConsentGiven,
      record.featured,
      asText(record.publishedAt),
      asText(record.createdAt),
      asText(record.updatedAt),
      record.sourceRowNumber,
    ];
  });

  const mediaHeaders = ["Record ID", "Alumnus", "Media type", "Media URL", "Drive file ID", "Title", "Caption", "Publication status", "Display order", "Created at", "Updated at"];
  const mediaRows: CellValue[][] = [];
  for (const record of records) {
    if (record.photoUrl) {
      mediaRows.push([record.id, record.name, "photo", record.photoUrl, record.photoDriveFileId, "Profile photo", "", record.status, "", "", ""]);
    }
  }
  for (const item of media) {
    mediaRows.push([
      item.alumniId,
      recordNames.get(item.alumniId) ?? "",
      item.mediaType,
      item.mediaUrl,
      item.googleDriveFileId,
      item.title,
      item.caption,
      item.status,
      item.displayOrder,
      asText(item.createdAt),
      asText(item.updatedAt),
    ]);
  }

  const workbook = createXlsx([
    { name: "Alumni backup", headers: alumniHeaders, widths: [38, 32, 28, 22, 24, 30, 30, 26, 22, 34, 60, 48, 38, 60, 28, 48, 20, 18, 20, 14, 24, 24, 24, 18], rows: alumniRows },
    { name: "Media links", headers: mediaHeaders, widths: [38, 28, 16, 60, 38, 36, 48, 20, 16, 24, 24], rows: mediaRows },
  ]);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(workbook, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition": `attachment; filename="lkc-alumni-backup-${date}.xlsx"`,
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
