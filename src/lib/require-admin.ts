import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, hasDatabaseUrl } from "@/db";
import { user } from "@/db/schema/auth";
import { isAllowedAdminEmail, isAuthConfigured } from "@/lib/admin-access";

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

  // Promote the original environment-allowlisted administrator once so Better Auth's
  // admin plugin can authorize admin-only operations for the existing account.
  if (allowedByEmail && !hasAdminRole) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, session.user.id));
  }

  return session.user;
}
