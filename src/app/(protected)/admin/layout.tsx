import Link from "next/link";
import { AdminSignOut } from "@/components/admin-sign-out";
import { requireAdmin } from "@/lib/require-admin";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-[var(--maroon)] text-xs font-bold text-white">LKC</span>
            <span>
              <span className="block text-sm font-semibold">Alumni administration</span>
              <span className="block max-w-[13rem] truncate text-xs text-[var(--muted)]">Signed in as {admin.email}</span>
            </span>
          </Link>
          <AdminSignOut />
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[13rem_1fr] lg:py-10">
        <aside>
          <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
            <Link className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)]" href="/admin">Overview</Link>
            <Link className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)]" href="/admin/alumni">Alumni records</Link>
            <Link className="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-white hover:text-[var(--maroon)]" href="/admin/import">Import CSV</Link>
          </nav>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
