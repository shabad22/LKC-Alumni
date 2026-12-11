import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { AdminAccountForm } from "@/components/admin-account-form";
import { AdminAccountDeleteButton } from "@/components/admin-account-delete-button";
import { AdminEmailForm } from "@/components/admin-email-form";
import { AdminPasswordResetForm } from "@/components/admin-password-reset-form";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { getAllowedAdminEmails, isPrimaryAdminEmail } from "@/lib/admin-access";
import { requirePrimaryAdmin } from "@/lib/require-admin";
import { createAdminAccount, deleteAdminAccount, resetAdminPassword, updateAdminEmail } from "./actions";

export const metadata: Metadata = { title: "Administrator accounts" };

export default async function AdminUsersPage() {
  const currentAdmin = await requirePrimaryAdmin();
  const admins = await db
    .select({ id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.role, "admin"))
    .orderBy(desc(user.createdAt));
  const hasPinnedPrimary = admins.some((admin) => admin.isPrimaryAdmin);
  const primaryEmail = (process.env.PRIMARY_ADMIN_EMAIL ?? getAllowedAdminEmails()[0] ?? "").toLowerCase();
  const canManageAdmins = currentAdmin.role?.split(",").includes("admin") && admins.some((admin) => admin.id === currentAdmin.id && admin.isPrimaryAdmin);

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Access management</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Administrator accounts</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Create additional trusted administrators. Each account is created directly with an admin role; there is no public registration page.</p>
      </div>

      {canManageAdmins ? <AdminAccountForm action={createAdminAccount} /> : (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">Only the protected owner account can create, update, or remove administrator accounts.</p>
      )}

      <section className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Current administrators</h2>
        {admins.length ? (
          <ul className="mt-5 divide-y divide-[var(--line)]">
            {admins.map((admin) => (
              <li className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between" key={admin.id}>
                <div>
                  <span className="font-medium">{admin.name}<span className="mt-1 block text-sm font-normal text-[var(--muted)] sm:inline sm:pl-3">{admin.email}</span></span>
                  {canManageAdmins && (admin.isPrimaryAdmin || (!hasPinnedPrimary && isPrimaryAdminEmail(admin.email)) || admin.id !== currentAdmin.id) ? (
                    <div className="mt-2">
                      <AdminEmailForm action={updateAdminEmail} currentEmail={admin.email} isPrimary={admin.isPrimaryAdmin || (!hasPinnedPrimary && isPrimaryAdminEmail(admin.email))} primaryEmail={primaryEmail} userId={admin.id} />
                    </div>
                  ) : null}
                  {canManageAdmins && !admin.isPrimaryAdmin && !isPrimaryAdminEmail(admin.email) ? (
                    <AdminPasswordResetForm action={resetAdminPassword} userId={admin.id} />
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-[var(--muted)]">Added {admin.createdAt.toLocaleDateString("en-IN")}</span>
                  {admin.isPrimaryAdmin || (!hasPinnedPrimary && isPrimaryAdminEmail(admin.email)) ? (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Primary admin · protected</span>
                  ) : admin.id === currentAdmin.id ? (
                    <span className="rounded-full bg-[var(--paper)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">Current account</span>
                  ) : canManageAdmins ? (
                    <AdminAccountDeleteButton email={admin.email} userId={admin.id} action={deleteAdminAccount} />
                  ) : (
                    <span className="text-xs text-[var(--muted)]">Owner managed</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-sm text-[var(--muted)]">No administrator accounts found.</p>}
      </section>
    </div>
  );
}
