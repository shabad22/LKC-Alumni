import type { Metadata } from "next";
import Link from "next/link";
import { AdminAlumniRecordsTable } from "@/components/admin-alumni-records-table";
import { getAlumniRecords } from "@/lib/alumni-data";
import { isAlumniStatus } from "@/lib/alumni-validation";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "Alumni records" };

const statuses = ["all", "draft", "published", "archived"] as const;
type StatusFilter = (typeof statuses)[number];

function isStatusFilter(value: string | undefined): value is StatusFilter {
  return statuses.some((status) => status === value);
}

export default async function AlumniRecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const selectedStatus: StatusFilter = isStatusFilter(params.status) ? params.status : "all";
  const query = params.q?.trim() ?? "";
  const admin = await requireAdmin();
  const records = await getAlumniRecords({
    query,
    status: selectedStatus === "all" ? "all" : isAlumniStatus(selectedStatus) ? selectedStatus : "all",
  });
  const canDelete = await isPrimaryAdminAccount(admin.id);

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Directory management</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Alumni records</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Search, review, and maintain alumni profiles and their story links.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/import" className="rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--maroon)] hover:text-[var(--maroon)]">Import CSV</Link>
          <Link href="/admin/alumni/new" className="rounded-full bg-[var(--maroon)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)]">Add alumnus +</Link>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
        <form className="grid gap-4 md:grid-cols-[1fr_12rem_auto] md:items-end" method="get">
          <label className="block text-sm font-medium">
            Search alumni
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={query} name="q" placeholder="Name, department, batch, designation, or location" />
          </label>
          <label className="block text-sm font-medium">
            Publication status
            <select className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3" defaultValue={selectedStatus} name="status">
              <option value="all">All records</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <button className="rounded-full border border-[var(--line)] px-5 py-3 text-sm font-semibold transition hover:border-[var(--maroon)] hover:text-[var(--maroon)]" type="submit">Apply filters</button>
        </form>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4 sm:px-6">
          <p className="text-sm font-semibold">{records.length === 250 ? "250+" : records.length} record{records.length === 1 ? "" : "s"}</p>
          <p className="text-xs text-[var(--muted)]">Showing up to 250 at a time</p>
        </div>
        {records.length ? <AdminAlumniRecordsTable canDelete={canDelete} canEditRecords={!canDelete} records={records} /> : (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-2xl">No alumni records found</p>
            <p className="mt-2 text-sm text-[var(--muted)]">Try a different search, import your spreadsheet, or add the first record.</p>
            <Link href="/admin/alumni/new" className="mt-5 inline-flex rounded-full bg-[var(--maroon)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--maroon-dark)]">Add an alumnus</Link>
          </div>
        )}
      </section>
    </div>
  );
}
