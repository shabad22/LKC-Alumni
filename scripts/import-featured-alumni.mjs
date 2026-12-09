import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import { parse } from "csv-parse/sync";
import pg from "pg";

config({ path: [".env.local", ".env"], quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Configure the project environment before importing records.");
}

const csvPath = fileURLToPath(new URL("../Documentation/ALUMNI-MEET-FEATURED-IMPORT.csv", import.meta.url));
const csv = readFileSync(csvPath, "utf8");
const records = parse(csv, { bom: true, columns: true, skip_empty_lines: true, trim: true });
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const slugify = (value) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 220).replace(/-+$/g, "") || "alumnus";
const identity = (name, batch) => `${name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase()}::${(batch || "").normalize("NFKC").replace(/[–—]/g, "-").trim().replace(/\s+/g, " ").toLowerCase()}`;
const checkedPhoto = (value) => {
  if (!value) return null;
  if (!/^\/alumni-photos\/[a-z0-9][a-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/i.test(value)) {
    throw new Error(`Unexpected bundled photo path: ${value}`);
  }
  if (!existsSync(resolve("public", value.slice(1)))) throw new Error(`Photo file is missing: ${value}`);
  return value;
};

const client = await pool.connect();
try {
  await client.query("BEGIN");
  const existing = await client.query("SELECT name, batch_label, slug FROM alumni");
  const identities = new Set(existing.rows.map((row) => identity(row.name, row.batch_label)));
  const slugs = new Set(existing.rows.map((row) => row.slug));
  const inserted = [];
  let skipped = 0;

  for (const record of records) {
    const name = record.Name?.trim();
    const batch = record["Batch Year"]?.trim() || null;
    if (!name) throw new Error("Every import row must have a name.");
    const key = identity(name, batch);
    if (identities.has(key)) {
      skipped += 1;
      continue;
    }

    const base = slugify([name, batch].filter(Boolean).join(" "));
    let slug = base;
    let suffix = 2;
    while (slugs.has(slug)) slug = `${base}-${suffix++}`;
    slugs.add(slug);
    identities.add(key);

    const result = await client.query(
      `INSERT INTO alumni (source_row_number, name, slug, photo_url, department, batch_label,
       current_designation, current_location, journey, source_label, source_url, status, consent_status, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'draft','pending',false)
       RETURNING id, name`,
      [
        Number.parseInt(record["S No."], 10) || null,
        name,
        slug,
        checkedPhoto(record["Photo Link"]?.trim()),
        record.Department?.trim() || null,
        batch,
        record.Designation?.trim() || null,
        record.Location?.trim() || null,
        record.Journey?.trim() || null,
        record.Source?.trim() || null,
        record["Source URL"]?.trim() || null,
      ],
    );
    inserted.push(result.rows[0]);
  }

  await client.query("COMMIT");
  console.log(`Inserted ${inserted.length} draft profiles; skipped ${skipped} existing matches.`);
  for (const row of inserted) console.log(`DRAFT ${row.name}`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
