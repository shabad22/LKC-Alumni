import Link from "next/link";
import { AdminSignOut } from "@/components/admin-sign-out";
import { CollegeBrand } from "@/components/college-brand";
import { requireAdmin } from "@/lib/require-admin";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-3 sm:flex-nowrap sm:px-8 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <CollegeBrand href="/admin" subtitle="Alumni administration" />
            <span className="hidden max-w-[13rem] truncate border-l border-[var(--line)] pl-3 text-xs text-[var(--muted)] md:block">Signed in as {admin.email}</span>
          </div>
          <div className="shrink-0"><AdminSignOut /></div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:gap-8 sm:px-8 sm:py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-10">
        <aside className="min-w-0">
          <nav className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:grid lg:grid-cols-1" aria-label="Admin navigation">
            <Link className="min-w-0 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)] sm:px-4" href="/admin">Overview</Link>
            <Link className="min-w-0 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)] sm:px-4" href="/admin/alumni">Alumni records</Link>
            <Link className="min-w-0 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)] sm:px-4" href="/admin/import">Import CSV</Link>
            <Link className="min-w-0 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)] sm:px-4" href="/admin/users">Admin accounts</Link>
            <Link className="min-w-0 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)] sm:px-4" href="/admin/storage">Media storage</Link>
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
