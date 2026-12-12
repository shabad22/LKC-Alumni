import type { Metadata } from "next";
import Link from "next/link";
import { AlumniCsvImporter } from "@/components/alumni-csv-importer";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "Import alumni spreadsheet" };

export default async function AlumniImportPage() {
  const admin = await requireAdmin();
  const canDownloadBackup = await isPrimaryAdminAccount(admin.id);

  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/alumni" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Alumni records</Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Spreadsheet import</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Import alumni records</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Import a CSV or Excel workbook, review the mapped rows, then resolve duplicates before saving. Imported profiles remain drafts until an administrator reviews consent and details.</p>
      </div>
      <section className="mb-8 flex flex-col gap-5 rounded-2xl border border-[var(--line)] bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Start with the template</p>
          <h2 className="mt-2 font-serif text-2xl">Download the sample CSV</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">Open the template in Excel or Google Sheets, replace the sample row, and save as CSV or Excel Workbook (.xlsx). Keep the header names and delete the sample row before importing.</p>
        </div>
        <a className="inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--maroon)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)]" download href="/alumni-import-template.csv">Download CSV template</a>
      </section>
      {canDownloadBackup ? (
        <section className="mb-8 flex flex-col gap-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Primary admin backup</p>
            <h2 className="mt-2 font-serif text-2xl">Download alumni data backup</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-950">Includes all alumni profile fields, photo links, video links, and other media links in an Excel workbook. This download is available only to the primary admin.</p>
          </div>
          <a className="inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900" download href="/api/admin/alumni/backup">Download Excel backup</a>
        </section>
      ) : null}
      <AlumniCsvImporter />
    </div>
  );
}
