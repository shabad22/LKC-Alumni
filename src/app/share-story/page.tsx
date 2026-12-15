import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PublicHeader } from "@/components/public-header";
import { AlumniStorySubmissionForm } from "@/components/alumni-story-submission-form";
import { hasDatabaseUrl } from "@/db";
import { getDriveConnection, getDriveFolderId } from "@/lib/google-drive";
import { submitAlumniStory } from "./actions";

export const metadata: Metadata = { title: "Share your LKC story" };

export default async function ShareStoryPage() {
  await connection();
  const driveConnection = hasDatabaseUrl() ? await getDriveConnection() : null;
  const mediaUploadsReady = Boolean(
    driveConnection &&
      process.env.GOOGLE_DRIVE_CLIENT_ID &&
      process.env.GOOGLE_DRIVE_CLIENT_SECRET &&
      process.env.GOOGLE_DRIVE_TOKEN_ENCRYPTION_KEY &&
      getDriveFolderId("GOOGLE_DRIVE_PENDING_FOLDER_ID") &&
      getDriveFolderId("GOOGLE_DRIVE_PUBLIC_PHOTO_FOLDER_ID") &&
      getDriveFolderId("GOOGLE_DRIVE_PUBLIC_VIDEO_FOLDER_ID"),
  );

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PublicHeader />
      <section className="relative isolate overflow-hidden bg-[var(--blue-deep)] text-white">
        <div className="pointer-events-none absolute -right-24 -top-44 size-[34rem] rounded-full border border-white/10" />
        <div className="relative mx-auto max-w-7xl px-6 py-14 sm:px-10 sm:py-20">
          <Link className="text-sm font-semibold text-white/70 transition hover:text-white" href="/alumni">← Alumni community</Link>
          <p className="mt-9 text-xs font-bold uppercase tracking-[0.2em] text-[var(--gold-light)]">Your story belongs here</p>
          <h1 className="mt-4 max-w-4xl font-serif text-5xl leading-tight tracking-[-0.03em] sm:text-6xl">Share your LKC journey.</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/75">Tell us about your time at Lyallpur Khalsa College and the path you have taken since. Your submission goes to the college team for review.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
        <aside className="rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8 lg:sticky lg:top-28">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">What happens next</p>
          <ol className="mt-6 space-y-5">
            {[
              ["01", "You submit", "Your story and optional media are saved privately for the college team."],
              ["02", "LKC reviews", "An administrator checks the story and any needed details."],
              ["03", "LKC confirms consent", "The college checks your publication consent before releasing the story."],
              ["04", "Your story goes live", "Only an approved profile with your consent appears publicly."],
            ].map(([number, title, description]) => (
              <li className="flex gap-4" key={number}>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue-wash)] font-mono text-xs font-bold text-[var(--blue)]">{number}</span>
                <div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-[var(--muted)]">{description}</p></div>
              </li>
            ))}
          </ol>
        </aside>
        <AlumniStorySubmissionForm action={submitAlumniStory} mediaUploadsReady={mediaUploadsReady} />
      </section>
    </main>
  );
}
