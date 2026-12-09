import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { PublicAlumniCard } from "@/components/public-alumni-card";
import { getPublishedAlumniRecords } from "@/lib/alumni-data";

export const metadata: Metadata = { title: "Alumni community" };

export default async function AlumniDirectoryPage() {
  await connection();
  const alumni = await getPublishedAlumniRecords(250);

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5 sm:px-10">
          <Link className="text-sm font-semibold text-[var(--maroon)] hover:underline" href="/">← LKC Alumni home</Link>
          <Link className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold hover:border-[var(--maroon)]" href="/sign-in">Admin sign in</Link>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-6 py-14 sm:px-10 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">One college. Many journeys.</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-6xl">The LKC alumni community</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">Discover the people, careers, and stories that connect Lyallpur Khalsa College graduates.</p>
        {alumni.length ? (
          <div className="mt-11 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((alumnus) => <PublicAlumniCard alumnus={alumnus} key={alumnus.id} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[var(--line)] bg-white p-8">
            <h2 className="font-serif text-2xl">No alumni profiles are published yet.</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">The administrator can publish a profile once the alumnus has given consent.</p>
          </div>
        )}
      </section>
    </main>
  );
}
