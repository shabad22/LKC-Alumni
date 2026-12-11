import type { Metadata } from "next";
import Link from "next/link";
import { getAlumniStatusCounts } from "@/lib/alumni-data";

export const metadata: Metadata = { title: "Admin overview" };

const setupItems = [
  "Neon Postgres connection configured",
  "Better Auth administrator access enabled",
  "Alumni and media schema ready for migration",
];

export default async function AdminPage() {
  const counts = await getAlumniStatusCounts();

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Foundation</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Admin overview</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Your private workspace for alumni records, spreadsheet imports, and published stories from the LKC community.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800"><span className="size-2 rounded-full bg-emerald-500" /> Admin access active</span>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Alumni record totals">
        {[
          { label: "Draft profiles", value: counts.draft, href: "/admin/alumni?status=draft" },
          { label: "Published profiles", value: counts.published, href: "/admin/alumni?status=published" },
          { label: "Archived profiles", value: counts.archived, href: "/admin/alumni?status=archived" },
        ].map((item) => (
          <article key={item.label} className="rounded-2xl border border-[var(--line)] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{item.label}</p>
            <p className="mt-3 font-serif text-3xl text-[var(--maroon)]">{item.value}</p>
            <Link className="mt-3 inline-block text-xs font-semibold text-[var(--muted)] hover:text-[var(--maroon)]" href={item.href}>View records →</Link>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Alumni management</p>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Create profiles, add Google Drive media links, preview records, and control what is ready to publish. Imported spreadsheet records are saved as drafts.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="rounded-full bg-[var(--maroon)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--maroon-dark)]" href="/admin/alumni">Manage alumni</Link>
          <Link className="rounded-full border border-[var(--line)] px-5 py-3 text-sm font-semibold hover:border-[var(--maroon)] hover:text-[var(--maroon)]" href="/admin/import">Import spreadsheet data</Link>
          <Link className="rounded-full border border-[var(--line)] px-5 py-3 text-sm font-semibold hover:border-[var(--maroon)] hover:text-[var(--maroon)]" href="/admin/users">Manage admin accounts</Link>
        </div>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Phase 1 foundation</p>
        <ul className="mt-5 space-y-4">
          {setupItems.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-6">
              <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800" aria-hidden="true">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
