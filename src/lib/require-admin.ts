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

  // Promote and permanently mark the original administrator so the protected
  // account remains identifiable even if the environment allowlist is reordered.
  if (isPrimaryAdminEmail(session.user.email)) {
    const [account] = await db
      .select({ role: user.role, isPrimaryAdmin: user.isPrimaryAdmin })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    if (account && (!account.isPrimaryAdmin || account.role !== "admin")) {
      await db.update(user).set({ role: "admin", isPrimaryAdmin: true }).where(eq(user.id, session.user.id));
    }
  } else if (allowedByEmail && !hasAdminRole) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, session.user.id));
  }

  return session.user;
}
