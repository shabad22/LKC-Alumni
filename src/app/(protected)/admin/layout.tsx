import Link from "next/link";
import { AdminSignOut } from "@/components/admin-sign-out";
import { AdminNavigation } from "@/components/admin-navigation";
import { CollegeBrand } from "@/components/college-brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { isPrimaryAdminAccount } from "@/lib/admin-ownership";
import { requireAdmin } from "@/lib/require-admin";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await requireAdmin();
  const isPrimaryAdmin = await isPrimaryAdminAccount(admin.id);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-3 sm:flex-nowrap sm:px-8 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <CollegeBrand href="/admin" subtitle="Alumni administration" />
            <span className="hidden max-w-[15rem] truncate border-l border-[var(--line)] pl-3 text-xs text-[var(--muted)] sm:block">Signed in as {admin.email}</span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <Link className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:border-[var(--maroon)] hover:text-[var(--maroon)]" href="/" rel="noopener noreferrer" target="_blank">Public website ↗</Link>
            <ThemeToggle />
            <AdminSignOut />
          </div>
          <p className="w-full truncate text-xs text-[var(--muted)] sm:hidden">Signed in as {admin.email}</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-5 px-3 py-4 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:px-8 lg:py-10">
        <aside className="admin-navigation-shell min-w-0 rounded-2xl border border-[var(--line)] bg-white/80 p-2 shadow-sm lg:h-fit lg:p-3">
          <AdminNavigation isPrimaryAdmin={isPrimaryAdmin} />
        </aside>
        <main className="min-w-0 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
