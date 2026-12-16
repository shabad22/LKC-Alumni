import type { Metadata } from "next";
import Link from "next/link";
import { CopyContactEmail } from "@/components/copy-contact-email";
import { PublicHeader } from "@/components/public-header";

export const metadata: Metadata = {
  title: "Alumni profile help",
  description: "Contact Lyallpur Khalsa College about an alumni profile, story, photo, video, or audio update.",
};

const subject = "Alumni profile update request";
const body = [
  "Hello LKC Alumni team,",
  "",
  "I would like to request an update to my alumni profile.",
  "",
  "Full name:",
  "Profile link (if available):",
  "Changes requested (photo, video, audio, journey, or other):",
  "",
  "I will attach any replacement photo, audio, or video file to this email.",
  "",
  "Thank you.",
].join("\n");
const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent("office@lkc.ac.in")}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const mailtoUrl = `mailto:office@lkc.ac.in?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export default function AlumniProfileHelpPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PublicHeader />
      <section className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
        <Link className="text-sm font-semibold text-[var(--blue)] hover:underline" href="/">← Back to the website</Link>
        <div className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(7,61,92,0.45)] sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">Alumni support</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Need to update your profile?</h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
            Contact the LKC team to correct or update a published profile, including your photo, video, audio, journey, or other details. Please include your full name and the profile link. Attach any replacement media to your message.
          </p>

          <div className="mt-8 rounded-2xl bg-[var(--blue-wash)] p-5 sm:p-6">
            <p className="text-sm font-semibold text-[var(--muted)]">Email the LKC office</p>
            <a className="mt-2 inline-block break-all text-xl font-bold text-[var(--blue)] underline decoration-[var(--blue)]/30 underline-offset-4 hover:decoration-[var(--blue)] sm:text-2xl" href={mailtoUrl}>office@lkc.ac.in</a>
            <div className="mt-5 flex flex-wrap gap-3">
              <a className="inline-flex items-center justify-center rounded-full bg-[var(--blue)] px-5 py-3 text-sm font-bold text-white transition hover:bg-[var(--blue-deep)]" href={gmailComposeUrl} rel="noreferrer" target="_blank">
                Open email in Gmail ↗
              </a>
              <a className="inline-flex items-center justify-center rounded-full border border-[var(--line-strong)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--blue)] hover:text-[var(--blue)]" href={mailtoUrl}>
                Open default email app
              </a>
              <CopyContactEmail />
            </div>
          </div>
          <p className="mt-5 text-xs leading-6 text-[var(--muted)]">If no email app opens, use Gmail above or copy the address into the email service you normally use.</p>
        </div>
      </section>
    </main>
  );
}
