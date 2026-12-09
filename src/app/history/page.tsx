import type { Metadata } from "next";
import Link from "next/link";
import { CollegeBrand } from "@/components/college-brand";
import { HistoryTimeline } from "@/components/history-timeline";

export const metadata: Metadata = {
  title: "Our history",
  description: "The Lyallpur Khalsa College story, from its 1908 beginnings in Lyallpur to its home in Jalandhar.",
};

export default function CollegeHistoryPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-8">
          <CollegeBrand />
          <Link className="rounded-full bg-[var(--blue)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)]" href="/alumni">Meet the alumni</Link>
        </div>
      </header>
      <section className="relative overflow-hidden bg-[var(--blue-deep)] text-white">
        <div className="pointer-events-none absolute -right-28 -top-48 size-[35rem] rounded-full border border-white/10" />
        <div className="relative mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-24">
          <Link className="text-sm font-semibold text-white/70 hover:text-white" href="/">← Back to home</Link>
          <p className="mt-12 text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--gold-light)]">Lyallpur · Jalandhar · generations</p>
          <h1 className="mt-4 max-w-4xl font-serif text-5xl leading-[1.05] sm:text-7xl">The story moved.<br /><span className="italic text-[var(--gold-light)]">The mission stayed.</span></h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Lyallpur Khalsa College began as a school in Lyallpur in 1908. Partition carried the institution across a border to Jalandhar. Its books, records, and commitment to education travelled with it.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">A century of purpose</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">A legacy built to outlast a border.</h2>
          <p className="mt-6 text-sm leading-7 text-[var(--muted)] sm:text-base">
            The history is more than a sequence of dates. It is the story of a community that protected its library and records during Partition, rebuilt in a new city, and continued making education accessible to generations of students.
          </p>
          <div className="mt-8 rounded-2xl border-l-4 border-[var(--saffron)] bg-white p-5 text-sm leading-7 text-[var(--muted)]">
            <p className="font-serif text-xl text-[var(--blue-deep)]">From Lyallpur to Jalandhar</p>
            <p className="mt-2">The college’s alumni remain part of that journey, carrying its values into new places and new fields.</p>
          </div>
        </aside>
        <div className="rounded-[1.75rem] border border-[var(--line)] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(7,61,92,0.45)] sm:p-10">
          <HistoryTimeline />
        </div>
      </section>
      <section className="border-y border-[var(--line)] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 sm:px-10 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">Watch the college story</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">A journey across generations and borders.</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">A documentary about Lyallpur Khalsa College’s history, beginning at the 3:03 mark selected for this page.</p>
            <a className="mt-5 inline-flex text-sm font-bold text-[var(--blue)] hover:underline" href="https://www.youtube.com/watch?v=InNgF9WK4xc&t=183s" rel="noreferrer" target="_blank">Open the full documentary on YouTube ↗</a>
          </div>
          <div className="aspect-video overflow-hidden rounded-3xl border border-[var(--line)] bg-black shadow-xl">
            <iframe allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen className="size-full border-0" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/InNgF9WK4xc?start=183" title="Lyallpur Khalsa College history documentary" />
          </div>
        </div>
      </section>
      <footer className="border-t border-[var(--line)] bg-white px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <CollegeBrand subtitle="Learning · service · belonging" />
          <Link className="text-sm font-bold text-[var(--blue)] hover:underline" href="/alumni">Explore the alumni community →</Link>
        </div>
      </footer>
    </main>
  );
}
