import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { AdminAccountForm } from "@/components/admin-account-form";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { createAdminAccount } from "./actions";

export const metadata: Metadata = { title: "Administrator accounts" };

export default async function AdminUsersPage() {
  const admins = await db
    .select({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt })
    .from(user)
    .where(eq(user.role, "admin"))
    .orderBy(desc(user.createdAt));

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Access management</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Administrator accounts</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Create additional trusted administrators. Each account is created directly with an admin role; there is no public registration page.</p>
      </div>

      <AdminAccountForm action={createAdminAccount} />

      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Current administrators</h2>
        {admins.length ? (
          <ul className="mt-5 divide-y divide-[var(--line)]">
            {admins.map((admin) => (
              <li className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between" key={admin.id}>
                <span className="font-medium">{admin.name}<span className="mt-1 block text-sm font-normal text-[var(--muted)] sm:inline sm:pl-3">{admin.email}</span></span>
                <span className="text-xs text-[var(--muted)]">Added {admin.createdAt.toLocaleDateString("en-IN")}</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-sm text-[var(--muted)]">No administrator accounts found.</p>}
      </section>
    </div>
  );
}
