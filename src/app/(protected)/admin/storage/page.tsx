import type { Metadata } from "next";
import { getDriveConnection, getDriveFolderId } from "@/lib/google-drive";
import { requirePrimaryAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "Media storage" };

const statusMessages: Record<string, string> = {
  connected: "Google Drive is connected to the official LKC account.",
  cancelled: "Google authorization was cancelled.",
  "wrong-account": "Connect using the configured primary owner Google account.",
  "state-error": "The Google authorization expired or did not match. Try connecting again.",
  "token-error": "Google did not return a refresh token. Reconnect and approve the requested access.",
  setup: "Add the Google OAuth client ID and secret to the server environment first.",
  "owner-email": "Connect Drive while signed in to the configured primary owner account.",
  "connection-error": "Google Drive could not be connected. Check the server logs and OAuth setup.",
};

export default async function AdminStoragePage({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  await requirePrimaryAdmin();
  const [{ drive }, connection] = await Promise.all([searchParams, getDriveConnection()]);
  const foldersConfigured = Boolean(
    getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID") &&
      getDriveFolderId("GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID") &&
      getDriveFolderId("GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID"),
  );
  const oauthConfigured = Boolean(process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.GOOGLE_DRIVE_CLIENT_SECRET && process.env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY);

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Application integrations</p>
      <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Media storage</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">Public story submissions will upload into the restricted LKC Alumni Pending folder. After an administrator confirms consent and publishes a story, its photo and video move into the public LKC Alumni Media folder.</p>

      {drive ? <p className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">{statusMessages[drive] ?? "Drive connection status updated."}</p> : null}

      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-2xl">Google Drive connection</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          {connection ? `Connected as ${connection.accountEmail} on ${connection.connectedAt.toLocaleDateString("en-IN")}.` : "Not connected yet. The owner must authorize the official Drive account once."}
        </p>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">OAuth and encryption configuration: {oauthConfigured ? "ready" : "waiting for the Google OAuth client and encryption key"}.</p>
        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">Folder configuration: {foldersConfigured ? "ready" : "waiting for the Pending, public photo, and public video folder IDs"}.</p>
        <a className="mt-6 inline-flex rounded-full bg-[var(--blue)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--blue-deep)]" href="/api/google-drive/connect">{connection ? "Reconnect official Drive" : "Connect official Drive"}</a>
        <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Only the protected owner can complete OAuth authorization. The refresh token is encrypted in Neon and is never sent to the public form.</p>
      </section>
    </div>
  );
}
