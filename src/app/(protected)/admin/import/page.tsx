import type { Metadata } from "next";
import Link from "next/link";
import { AlumniCsvImporter } from "@/components/alumni-csv-importer";

export const metadata: Metadata = { title: "Import alumni CSV" };

export default function AlumniImportPage() {
  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/alumni" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Alumni records</Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Spreadsheet import</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Import alumni records</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Review the mapped rows and resolve duplicates before anything is saved. Imported profiles remain drafts until you check consent and details.</p>
      </div>
      <AlumniCsvImporter />
    </div>
  );
}
