import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isPrimaryAdminEmail } from "@/lib/admin-access";
import { getDriveOAuthConfig } from "@/lib/google-drive";
import { requirePrimaryAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";

export async function GET() {
  const admin = await requirePrimaryAdmin();
  if (!isPrimaryAdminEmail(admin.email)) return NextResponse.redirect(new URL("/admin/storage?error=owner-email", process.env.BETTER_AUTH_URL));

  let config: ReturnType<typeof getDriveOAuthConfig>;
  try {
    config = getDriveOAuthConfig();
  } catch {
    return NextResponse.redirect(new URL("/admin/storage?error=setup", process.env.BETTER_AUTH_URL));
  }

  const state = randomBytes(32).toString("base64url");
  const cookieStore = await cookies();
  cookieStore.set("lkc-drive-oauth-state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/google-drive/callback",
    maxAge: 600,
  });

  const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizationUrl.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/userinfo.email",
    access_type: "offline",
    include_granted_scopes: "true",
    prompt: "consent",
    login_hint: admin.email,
    state,
  }).toString();
  return NextResponse.redirect(authorizationUrl);
}
