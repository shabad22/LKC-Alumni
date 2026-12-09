import Link from "next/link";
import { connection } from "next/server";
import { PublicAlumniCard } from "@/components/public-alumni-card";
import { getPublishedAlumniRecords } from "@/lib/alumni-data";

const pillars = [
  {
    number: "01",
    title: "Find your people",
    description:
      "Explore a growing directory of graduates, departments, and batches from across the LKC community.",
  },
  {
    number: "02",
    title: "Share the journey",
    description:
      "Hear alumni describe the people, choices, and experiences that shaped their lives after college.",
  },
  {
    number: "03",
    title: "Stay connected",
    description:
      "Keep the bond with Lyallpur Khalsa College alive and make it easier for alumni to reconnect.",
  },
];

export default async function Home() {
  await connection();
  const alumni = await getPublishedAlumniRecords(6);

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label="LKC Alumni home">
          <span className="flex size-11 items-center justify-center rounded-full bg-[var(--maroon)] text-sm font-bold tracking-wide text-white">
            LKC
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold">Lyallpur Khalsa College</span>
            <span className="block text-xs text-[var(--muted)]">Alumni community</span>
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium sm:gap-8" aria-label="Main navigation">
          <a href="#community" className="hidden transition hover:text-[var(--maroon)] sm:inline">Our community</a>
          <a href="#stories" className="hidden transition hover:text-[var(--maroon)] sm:inline">Alumni stories</a>
          <Link href="/sign-in" className="rounded-full border border-[var(--line)] px-4 py-2.5 transition hover:border-[var(--maroon)] hover:text-[var(--maroon)]">
            Admin sign in
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid w-full max-w-7xl gap-12 px-6 pb-24 pt-12 sm:px-10 sm:pb-32 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="absolute -right-36 -top-8 size-[28rem] rounded-full bg-[var(--gold-wash)] blur-3xl" aria-hidden="true" />
        <div className="relative z-10 max-w-3xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">
            <span className="size-2 rounded-full bg-[var(--gold)]" />
            One college. Many journeys.
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-7xl">
            The LKC story is still being <span className="font-serif italic font-normal text-[var(--maroon)]">written.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--muted)]">
            A home for the people, memories, and stories that connect Lyallpur Khalsa College alumni across generations and around the world.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="#community" className="rounded-full bg-[var(--maroon)] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-14px_rgba(111,31,49,0.65)] transition hover:-translate-y-0.5 hover:bg-[var(--maroon-dark)]">
              Explore the community <span aria-hidden="true">↗</span>
            </Link>
            <Link href="#stories" className="rounded-full px-5 py-3.5 text-sm font-semibold text-[var(--ink)] transition hover:bg-white">
              Discover alumni stories <span aria-hidden="true">↓</span>
            </Link>
          </div>
          <p className="mt-12 border-l-2 border-[var(--gold)] pl-4 font-serif text-lg italic text-[var(--muted)]">
            “The friendships and lessons we carry from college travel with us.”
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
          <div className="absolute -left-7 top-14 h-64 w-52 rotate-[-8deg] rounded-[2rem] border border-[var(--gold)]/50 bg-[var(--gold-wash)]" aria-hidden="true" />
          <div className="relative min-h-[26rem] overflow-hidden rounded-[2rem] bg-[var(--maroon)] p-8 text-white shadow-[0_30px_80px_-38px_rgba(65,25,35,0.6)] sm:min-h-[31rem] sm:p-10">
            <div className="absolute -right-14 -top-14 size-64 rounded-full border border-white/15" aria-hidden="true" />
            <div className="absolute -right-1 top-8 size-44 rounded-full border border-white/10" aria-hidden="true" />
            <div className="absolute -bottom-24 -left-16 size-72 rounded-full bg-[var(--maroon-dark)]" aria-hidden="true" />
            <div className="relative flex h-full min-h-[22rem] flex-col justify-between sm:min-h-[23rem]">
              <div className="flex items-start justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-white/65">The alumni archive</span>
                <span className="font-serif text-4xl italic text-[var(--gold-light)]">∞</span>
              </div>
              <div className="my-12">
                <p className="font-serif text-4xl leading-tight sm:text-5xl">A lifetime of connection.</p>
                <p className="mt-5 max-w-xs text-sm leading-6 text-white/70">Every graduate adds a new chapter to the LKC story.</p>
              </div>
              <div className="flex items-end justify-between border-t border-white/20 pt-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/55">Rooted in</p>
                  <p className="mt-1 text-lg font-semibold">Jalandhar, Punjab</p>
                </div>
                <span className="text-3xl text-[var(--gold-light)]" aria-hidden="true">✳</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -right-2 rounded-2xl border border-[var(--line)] bg-white px-5 py-4 shadow-lg sm:-right-8">
            <p className="font-serif text-2xl text-[var(--maroon)]">Since 1908</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">Learning. Leading. Belonging.</p>
          </div>
        </div>
      </section>

      <section id="community" className="border-y border-[var(--line)] bg-white/70">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-10 lg:grid-cols-[0.75fr_1.25fr] lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">A shared legacy</p>
            <h2 className="mt-5 max-w-md font-serif text-4xl leading-tight sm:text-5xl">College days become lifelong bonds.</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {pillars.map((pillar) => (
              <article key={pillar.number} className="border-t border-[var(--line)] pt-5">
                <span className="font-serif text-sm italic text-[var(--gold)]">{pillar.number}</span>
                <h3 className="mt-4 text-lg font-semibold">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="stories" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">The LKC community</p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">Alumni making their mark.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[var(--muted)]">Meet the graduates carrying the LKC spirit into their communities, careers, and journeys around the world.</p>
        </div>
        {alumni.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((alumnus) => <PublicAlumniCard alumnus={alumnus} key={alumnus.id} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-[1.75rem] bg-[var(--sand)] p-7 sm:p-10">
            <p className="font-serif text-2xl">The first stories are on their way.</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              Alumni profiles will appear here after the administrator marks them as published and confirms consent.
            </p>
          </div>
        )}
        {alumni.length > 0 ? (
          <div className="mt-9 text-center">
            <Link className="inline-flex rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold text-[var(--maroon)] transition hover:border-[var(--maroon)]" href="/alumni">
              Explore the full alumni directory <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
        ) : null}
      </section>

      <footer className="border-t border-[var(--line)] px-6 py-7 text-center text-xs text-[var(--muted)] sm:px-10">
        Lyallpur Khalsa College Alumni · Jalandhar, Punjab
      </footer>
    </main>
  );
}
