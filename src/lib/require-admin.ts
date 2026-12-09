import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasDatabaseUrl } from "@/db";
import { isAllowedAdminEmail, isAuthConfigured } from "@/lib/admin-access";

export async function requireAdmin() {
  if (!hasDatabaseUrl() || !isAuthConfigured()) {
    redirect("/sign-in?setup=1");
  }

  const session = await auth.api.getSession({ headers: await headers() });

  if (!session || !isAllowedAdminEmail(session.user.email)) {
    redirect("/sign-in");
  }

  return session.user;
}
