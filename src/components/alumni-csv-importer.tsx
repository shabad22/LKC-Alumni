"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteImportedAlumni,
  importAlumniCsv,
  previewAlumniCsv,
  type DeleteImportedState,
  type ImportPreviewState,
  type ImportResultState,
} from "@/app/(protected)/admin/import/actions";

const emptyPreview: ImportPreviewState = {};
const emptyResult: ImportResultState = {};
const emptyDeleteResult: DeleteImportedState = {};

export function AlumniCsvImporter({ importedCount }: { importedCount: number }) {
  const [preview, previewAction, isPreviewing] = useActionState(previewAlumniCsv, emptyPreview);
  const [result, importAction, isImporting] = useActionState(importAlumniCsv, emptyResult);
  const [deleteResult, deleteAction, isDeleting] = useActionState(deleteImportedAlumni, emptyDeleteResult);
  const rows = preview.rows ?? [];
  const importableCount = rows.filter((row) => row.errors.length === 0).length;

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Choose a spreadsheet</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
          Use the columns `S No.`, `Name`, `Batch Year`, `Department`, `Location`, `Designation`, `Video Link`, `Photo Link`, `Journey`, `Source`, and `Source URL`. The importer accepts CSV and .xlsx files. Missing profile fields stay blank; imported profiles remain drafts until reviewed.
        </p>
        <p className="mt-2 max-w-3xl text-xs leading-5 text-[var(--muted)]">Name is required, and the first worksheet must contain the alumni table. Put Google Drive share links in the Photo Link and Video Link columns; the importer does not change Drive sharing permissions. Spreadsheet imports do not upload embedded media. Use the public story form for file uploads, which enter the Pending review flow.</p>
        <form action={previewAction} className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="block flex-1 text-sm font-medium">
            CSV or Excel file (CSV up to 400 KB; .xlsx up to 4 MB)
            <input
              accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="mt-2 block w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-4 py-3 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[var(--maroon)] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
              name="file"
              required
              type="file"
            />
          </label>
          <button
            className="rounded-full bg-[var(--maroon)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:opacity-50"
            disabled={isPreviewing}
            type="submit"
          >
            {isPreviewing ? "Reading spreadsheet…" : "Preview import"}
          </button>
        </form>
        {preview.error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{preview.error}</p> : null}
      </section>

      {preview.rows ? (
        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Import preview</p>
              <h2 className="mt-2 font-serif text-3xl">{rows.length} spreadsheet rows</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{preview.validCount} rows can be imported; {preview.duplicateCount} possible duplicates need a policy.</p>
            </div>
            <Link href="/admin/alumni" className="text-sm font-semibold text-[var(--maroon)] hover:underline">Return to alumni records</Link>
          </div>

          {preview.missingHeaders?.length ? (
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              These optional columns were not found and will import as blank: {preview.missingHeaders.join(", ")}.
            </p>
          ) : null}

          <div className="mt-6 overflow-x-auto rounded-xl border border-[var(--line)]">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <thead className="bg-[var(--paper)] text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">CSV row</th>
                  <th className="px-4 py-3">Alumnus</th>
                  <th className="px-4 py-3">Department / batch</th>
                  <th className="px-4 py-3">Links</th>
                  <th className="px-4 py-3">Review</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.rowNumber} className="border-t border-[var(--line)] align-top">
                    <td className="px-4 py-4 text-[var(--muted)]">{row.rowNumber}</td>
                    <td className="px-4 py-4">
                      <p className="font-semibold">{row.name || "Name missing"}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{row.designation || "No designation"}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p>{row.department || "Department blank"}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{row.batchLabel || "Batch blank"}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-[var(--muted)]">
                      {row.photoLink ? <p>Photo link included</p> : <p>No photo link</p>}
                      {row.videoLink ? <p className="mt-1">Video link included</p> : <p className="mt-1">No video link</p>}
                      {row.sourceLabel ? <p className="mt-1">Source: {row.sourceLabel}</p> : <p className="mt-1">No source supplied</p>}
                    </td>
                    <td className="max-w-sm px-4 py-4">
                      {row.duplicate ? <p className="mb-2 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">{row.duplicate === "existing" ? "Matches an existing record" : "Repeated in this file"}</p> : null}
                      {row.errors.length ? <ul className="space-y-1 text-xs text-red-800">{row.errors.map((error) => <li key={error}>• {error}</li>)}</ul> : null}
                      {row.warnings.length ? <ul className="space-y-1 text-xs text-[var(--muted)]">{row.warnings.map((warning) => <li key={warning}>• {warning}</li>)}</ul> : null}
                      {!row.errors.length && !row.warnings.length && !row.duplicate ? <span className="text-xs font-semibold text-emerald-800">Ready as draft</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={importAction} className="mt-6 flex flex-col gap-5 rounded-2xl bg-[var(--paper)] p-5 sm:flex-row sm:items-end sm:justify-between">
            <input name="csvText" type="hidden" value={preview.csvText ?? ""} />
            <label className="block text-sm font-medium">
              How should duplicates be handled?
              <select className="mt-2 block w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3" defaultValue="skip" name="duplicatePolicy">
                <option value="skip">Skip duplicates (recommended)</option>
                <option value="update">Update matching records with nonblank spreadsheet values</option>
                <option value="separate">Import as separate records</option>
              </select>
            </label>
            <button
              className="rounded-full bg-[var(--maroon)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isImporting || importableCount === 0}
              type="submit"
            >
              {isImporting ? "Importing…" : `Import ${importableCount} eligible rows`}
            </button>
          </form>

          {result.error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{result.error}</p> : null}
          {result.message ? <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900" role="status">{result.message} <Link className="font-semibold underline" href="/admin/alumni?status=draft">Review drafts</Link></p> : null}
        </section>
      ) : null}

      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">Bulk cleanup</p>
        <h2 className="mt-2 font-serif text-2xl">Delete spreadsheet-imported profiles</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
          This permanently removes profiles tracked as spreadsheet imports and their database media links. It does not remove files from Google Drive. New imports are tracked automatically; older records without an import row number are not included.
        </p>
        <p className="mt-3 text-sm font-semibold">{importedCount} profile{importedCount === 1 ? "" : "s"} currently marked as spreadsheet imports</p>
        {importedCount > 0 ? (
          <form action={deleteAction} className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,18rem)_auto] sm:items-end">
            <label className="text-sm font-medium">
              Type DELETE to confirm
              <input className="mt-2 w-full rounded-xl border border-red-200 px-4 py-3 outline-none focus:border-red-500" autoComplete="off" name="confirmation" required />
            </label>
            <button className="rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60" disabled={isDeleting} type="submit">
              {isDeleting ? "Deleting…" : `Delete ${importedCount} imported profiles`}
            </button>
          </form>
        ) : null}
        {deleteResult.error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{deleteResult.error}</p> : null}
        {deleteResult.message ? <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">{deleteResult.message}</p> : null}
      </section>
    </div>
  );
}
