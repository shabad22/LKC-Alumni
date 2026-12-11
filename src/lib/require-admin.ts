import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, hasDatabaseUrl } from "@/db";
import { user } from "@/db/schema/auth";
import { isAllowedAdminEmail, isAuthConfigured, isPrimaryAdminEmail } from "@/lib/admin-access";

export async function requireAdmin() {
  if (!hasDatabaseUrl() || !isAuthConfigured()) {
    redirect("/sign-in?setup=1");
  }

  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/sign-in");
  }

  const allowedByEmail = isAllowedAdminEmail(session.user.email);
  const hasAdminRole = session.user.role?.split(",").includes("admin") ?? false;

  if (!allowedByEmail && !hasAdminRole) redirect("/sign-in");

  // Pin the official owner by configured email. The permanent marker follows
  // the account if its email is changed later.
  if (isPrimaryAdminEmail(session.user.email)) {
    await db.transaction(async (tx) => {
      await tx.update(user).set({ isPrimaryAdmin: false }).where(eq(user.isPrimaryAdmin, true));
      await tx.update(user).set({ role: "admin", isPrimaryAdmin: true }).where(eq(user.id, session.user.id));
    });
  } else if (allowedByEmail && !hasAdminRole) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, session.user.id));
  }

  return session.user;
}

export async function requirePrimaryAdmin() {
  const currentAdmin = await requireAdmin();
  const [account] = await db
    .select({ isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, currentAdmin.id))
    .limit(1);

  if (!account?.isPrimaryAdmin) {
    redirect("/admin?error=owner-only");
  }

  return currentAdmin;
}
