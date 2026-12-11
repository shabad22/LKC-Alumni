import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isPrimaryAdminEmail } from "@/lib/admin-access";
import { getDriveOAuthConfig, saveDriveConnection } from "@/lib/google-drive";
import { requirePrimaryAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";

function settingsRedirect(result: string) {
  return NextResponse.redirect(new URL(`/admin/storage?drive=${encodeURIComponent(result)}`, process.env.BETTER_AUTH_URL));
}

export async function GET(request: NextRequest) {
  const admin = await requirePrimaryAdmin();
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("lkc-drive-oauth-state")?.value;
  cookieStore.delete("lkc-drive-oauth-state");
  const returnedState = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");

  if (!expectedState || !returnedState || returnedState !== expectedState) return settingsRedirect("state-error");
  if (!code) return settingsRedirect("cancelled");

  try {
    const config = getDriveOAuthConfig();
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: config.redirectUri, grant_type: "authorization_code" }),
      cache: "no-store",
    });
    const token = await tokenResponse.json() as { access_token?: string; refresh_token?: string; error?: string };
    if (!tokenResponse.ok || !token.access_token || !token.refresh_token) return settingsRedirect("token-error");

    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });
    const profile = await profileResponse.json() as { email?: string; verified_email?: boolean };
    if (!profileResponse.ok || !profile.email || !profile.verified_email || profile.email.toLowerCase() !== admin.email.toLowerCase() || !isPrimaryAdminEmail(profile.email)) {
      return settingsRedirect("wrong-account");
    }

    await saveDriveConnection(profile.email.toLowerCase(), token.refresh_token);
    return settingsRedirect("connected");
  } catch (error) {
    console.error("Google Drive connection failed:", error instanceof Error ? error.message : "Unknown error");
    return settingsRedirect("connection-error");
  }
}
