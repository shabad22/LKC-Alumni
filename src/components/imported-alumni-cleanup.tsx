"use client";

import { useState, type FormEvent } from "react";
import { useActionState } from "react";
import { deleteImportedAlumni, type DeleteImportedState } from "@/app/(protected)/admin/import/actions";
import type { ImportedAlumniRecord } from "@/lib/admin-import-cleanup";

const emptyState: DeleteImportedState = {};

export function ImportedAlumniCleanup({ records }: { records: ImportedAlumniRecord[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, deleteAction, isDeleting] = useActionState(deleteImportedAlumni, emptyState);
  const allSelected = records.length > 0 && selectedIds.length === records.length;

  function submitDelete(event: FormEvent<HTMLFormElement>) {
    if (selectedIds.length === 0 || !window.confirm(`Delete ${selectedIds.length} selected profile${selectedIds.length === 1 ? "" : "s"}? Uploaded Drive media will be moved back to Pending.`)) {
      event.preventDefault();
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-red-700">Owner controls</p>
          <h2 className="mt-2 font-serif text-2xl">Delete imported alumni profiles</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)]">
            Select individual records or select all. Uploaded Drive media linked to selected profiles will be returned to the Pending folder before the profiles are removed.
          </p>
        </div>
        <p className="shrink-0 text-sm font-semibold">{records.length} imported profile{records.length === 1 ? "" : "s"}</p>
      </div>

      {records.length ? (
        <form action={deleteAction} onSubmit={submitDelete}>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-[var(--paper)] px-4 py-3">
            <label className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold">
              <input
                aria-label="Select all imported alumni profiles"
                checked={allSelected}
                className="size-5 accent-[var(--maroon)]"
                onChange={(event) => setSelectedIds(event.target.checked ? records.map((record) => record.id) : [])}
                type="checkbox"
              />
              Select all
            </label>
            <span className="text-xs text-[var(--muted)]">{selectedIds.length} selected</span>
          </div>

          <ul className="mt-3 max-h-[34rem] divide-y divide-[var(--line)] overflow-y-auto rounded-xl border border-[var(--line)]">
            {records.map((record) => {
              const checked = selectedIds.includes(record.id);
              return (
                <li key={record.id}>
                  <label className={`flex min-h-16 cursor-pointer items-start gap-3 p-4 transition hover:bg-[var(--paper)] ${checked ? "bg-[var(--blue-wash)]" : "bg-white"}`}>
                    <input
                      aria-label={`Select ${record.name}`}
                      checked={checked}
                      className="mt-1 size-5 shrink-0 accent-[var(--maroon)]"
                      name="recordIds"
                      onChange={(event) => setSelectedIds((current) => event.target.checked
                        ? [...current, record.id]
                        : current.filter((id) => id !== record.id))}
                      type="checkbox"
                      value={record.id}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-semibold text-[var(--ink)]">{record.name}</span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                        {[record.department, record.batchLabel ? `Batch ${record.batchLabel}` : null, record.currentDesignation, record.sourceRowNumber ? `Import row ${record.sourceRowNumber}` : null].filter(Boolean).join(" · ") || "Profile details not added"}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-[var(--muted)]">This is permanent for the selected database records. Google Drive files are retained in Pending.</p>
            <button
              className="min-h-11 w-full rounded-full bg-red-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              disabled={isDeleting || selectedIds.length === 0}
              type="submit"
            >
              {isDeleting ? "Deleting selected…" : `Delete selected (${selectedIds.length})`}
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-5 rounded-xl bg-[var(--paper)] p-4 text-sm text-[var(--muted)]">No spreadsheet-imported profiles are currently available to delete.</p>
      )}

      {result.error ? <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{result.error}</p> : null}
      {result.message ? <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">{result.message}</p> : null}
    </section>
  );
}
