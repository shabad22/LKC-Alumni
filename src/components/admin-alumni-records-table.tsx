"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { deleteSelectedAlumni, type DeleteAlumniState } from "@/app/(protected)/admin/alumni/actions";
import type { AdminAlumniRecord } from "@/lib/alumni-data";

const emptyState: DeleteAlumniState = {};

function statusStyle(status: AdminAlumniRecord["status"]) {
  if (status === "published") return "bg-emerald-100 text-emerald-900";
  if (status === "archived") return "bg-stone-200 text-stone-700";
  return "bg-amber-100 text-amber-900";
}

export function AdminAlumniRecordsTable({ records, canDelete, canEditRecords }: { records: AdminAlumniRecord[]; canDelete: boolean; canEditRecords: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [state, action, pending] = useActionState(deleteSelectedAlumni, emptyState);
  const allSelected = records.length > 0 && records.every((record) => selected.includes(record.id));

  function toggleAll() {
    setSelected(allSelected ? [] : records.map((record) => record.id));
  }

  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Permanently delete ${selected.length} selected alumni record${selected.length === 1 ? "" : "s"}? This cannot be undone.`)) {
      event.preventDefault();
    }
  }

  return (
    <>
      {canDelete ? (
        <form action={action} onSubmit={confirmDelete}>
          {selected.map((id) => <input key={id} name="recordIds" type="hidden" value={id} />)}
          <div className="flex flex-col gap-3 border-b border-[var(--line)] bg-[var(--paper)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium">
              <input checked={allSelected} className="size-4 accent-[var(--maroon)]" onChange={toggleAll} type="checkbox" />
              Select all shown ({records.length})
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <span aria-live="polite" className="text-sm text-[var(--muted)]">{selected.length} selected</span>
              <button className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50" disabled={!selected.length || pending} type="submit">
                {pending ? "Deleting…" : "Delete selected permanently"}
              </button>
            </div>
          </div>
          {state.error ? <p className="px-5 pt-4 text-sm font-medium text-red-700 sm:px-6" role="alert">{state.error}</p> : null}
          {state.message ? <p className="px-5 pt-4 text-sm font-medium text-emerald-800 sm:px-6" role="status">{state.message}</p> : null}
        </form>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-[var(--paper)] text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
            <tr>
              {canDelete ? <th className="w-12 px-3 py-3"><span className="sr-only">Select record</span></th> : null}
              <th className="px-5 py-3">Alumnus</th>
              <th className="px-5 py-3">Department / batch</th>
              <th className="px-5 py-3">Current role</th>
              <th className="px-5 py-3">Consent</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr className="border-t border-[var(--line)]" key={record.id}>
                {canDelete ? <td className="px-3 py-4"><input aria-label={`Select ${record.name}`} checked={selected.includes(record.id)} className="size-4 accent-[var(--maroon)]" onChange={() => toggle(record.id)} type="checkbox" /></td> : null}
                <td className="px-5 py-4"><p className="font-semibold">{record.name}</p><p className="mt-1 text-xs text-[var(--muted)]">{record.currentLocation || "Location not added"}</p></td>
                <td className="px-5 py-4"><p>{record.department || "Department not added"}</p><p className="mt-1 text-xs text-[var(--muted)]">{record.batchLabel || "Batch not added"}</p></td>
                <td className="px-5 py-4">{record.currentDesignation || "Not added"}</td>
                <td className="px-5 py-4 text-xs capitalize">{record.consentStatus}</td>
                <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyle(record.status)}`}>{record.status}</span></td>
                <td className="px-5 py-4 text-right">{canDelete || (canEditRecords && record.status !== "archived") ? <Link className="font-semibold text-[var(--maroon)] hover:underline" href={`/admin/alumni/${record.id}`}>Edit</Link> : <span className="text-xs text-[var(--muted)]">Primary admin only</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
