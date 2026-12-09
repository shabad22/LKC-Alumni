import Link from "next/link";
import { connection } from "next/server";
import { CollegeBrand } from "@/components/college-brand";
import { HistoryTimeline } from "@/components/history-timeline";
import { PublicAlumniCard } from "@/components/public-alumni-card";
import { getPublishedAlumniRecords } from "@/lib/alumni-data";

const communityValues = [
  { number: "01", title: "Learning for life", text: "A tradition of education that prepares people to contribute wherever their paths lead." },
  { number: "02", title: "Service with purpose", text: "A community shaped by responsibility, compassion, and a belief in shared progress." },
  { number: "03", title: "Belonging across borders", text: "From Lyallpur to Jalandhar and across the world, the LKC connection travels with its people." },
];

export default async function Home() {
  await connection();
  const alumni = await getPublishedAlumniRecords(6);

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3 sm:px-8">
          <CollegeBrand />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-[var(--muted)] md:flex" aria-label="Main navigation">
            <Link className="transition hover:text-[var(--blue)]" href="/history">Our history</Link>
            <a className="transition hover:text-[var(--blue)]" href="#community">Our values</a>
            <a className="transition hover:text-[var(--blue)]" href="#stories">Alumni stories</a>
            <Link className="rounded-full bg-[var(--blue)] px-5 py-2.5 text-white transition hover:bg-[var(--maroon-dark)]" href="/sign-in">Admin sign in</Link>
          </nav>
          <Link className="rounded-full bg-[var(--blue)] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--maroon-dark)] md:hidden" href="/alumni">Alumni</Link>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[var(--blue-deep)] text-white">
        <div className="pointer-events-none absolute -right-40 -top-56 size-[42rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-14 -top-28 size-[30rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 left-[42%] size-[30rem] rounded-full bg-[var(--blue)]/25 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:py-28">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85">
              <span className="size-2 rounded-full bg-[var(--saffron)]" />
              A legacy carried forward
            </p>
            <h1 className="mt-7 font-serif text-5xl leading-[1.05] tracking-[-0.035em] sm:text-7xl">
              From Lyallpur<br />
              <span className="italic text-[var(--gold-light)]">to Jalandhar.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
              A college changes its address. Its people carry the story forward. Discover the history and alumni community of Lyallpur Khalsa College.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link className="rounded-full bg-[var(--saffron)] px-6 py-3.5 text-sm font-bold text-[var(--blue-deep)] shadow-[0_12px_35px_-18px_rgba(245,134,52,0.9)] transition hover:-translate-y-0.5 hover:bg-[var(--gold-light)]" href="/alumni">
                Meet the alumni <span aria-hidden="true" className="ml-1">↗</span>
              </Link>
              <Link className="rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10" href="/history">
                Explore our history
              </Link>
            </div>
            <p className="mt-10 max-w-xl border-l-2 border-[var(--saffron)] pl-4 text-sm leading-6 text-white/60">
              Khalsa High School began in Lyallpur in 1908. After Partition, the college made a new home in Jalandhar.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute -inset-4 rotate-2 rounded-[2rem] border border-[var(--saffron)]/45" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-sm sm:p-9">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">The beginning</p>
                  <p className="mt-3 font-serif text-8xl leading-none tracking-[-0.06em] text-[var(--gold-light)] sm:text-9xl">1908</p>
                </div>
                <span className="mt-2 rounded-full border border-[var(--saffron)]/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-[var(--gold-light)]">Lyallpur</span>
              </div>
              <div className="my-8 h-px bg-white/20" />
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">A school</p>
                  <p className="mt-1 font-serif text-2xl">Khalsa High</p>
                </div>
                <span className="text-xl text-[var(--saffron)]" aria-hidden="true">→</span>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">A college</p>
                  <p className="mt-1 font-serif text-2xl">1924</p>
                </div>
              </div>
              <div className="mt-8 rounded-2xl bg-[var(--saffron)] p-5 text-[var(--blue-deep)] sm:p-6">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em]">1947 · A journey across the border</p>
                <p className="mt-2 font-serif text-2xl leading-tight">The library came with the college.</p>
                <p className="mt-2 text-sm leading-6 text-[var(--blue-deep)]/75">Rebuilt in Jalandhar, its mission continued.</p>
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-white/50">Lyallpur · now Faisalabad, Pakistan</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--line)] bg-white">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-7 sm:grid-cols-3 sm:px-10">
          {[
            { year: "1908", label: "Khalsa High School founded" },
            { year: "1924", label: "Khalsa College established" },
            { year: "1947", label: "A new home in Jalandhar" },
          ].map((item) => (
            <div className="flex items-center gap-4 border-l-2 border-[var(--saffron)] pl-4" key={item.year}>
              <span className="font-serif text-2xl font-bold text-[var(--blue)]">{item.year}</span>
              <span className="text-sm font-medium text-[var(--muted)]">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="history" className="scroll-mt-24 bg-[var(--paper)]">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">A story in motion</p>
            <h2 className="mt-4 max-w-lg font-serif text-4xl leading-tight sm:text-5xl">One institution.<br /><span className="text-[var(--blue)]">Two homes.</span></h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-[var(--muted)] sm:text-base">
              The college began in Lyallpur, now Faisalabad. In 1947, Partition forced it to move. Its people protected the library and records, brought them to Jalandhar, and started again.
            </p>
            <Link className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[var(--blue)] hover:underline" href="/history">
              Read the full history <span aria-hidden="true">→</span>
            </Link>
            <div className="mt-10 hidden rounded-[1.5rem] bg-[var(--blue-deep)] p-6 text-white lg:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-white/55">Lyallpur to Jalandhar</p>
              <p className="mt-3 font-serif text-2xl">The books travelled.<br />The learning continued.</p>
              <span className="mt-5 block h-1 w-16 rounded-full bg-[var(--saffron)]" />
            </div>
          </div>
          <div className="rounded-[1.75rem] border border-[var(--line)] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(7,61,92,0.45)] sm:p-10">
            <HistoryTimeline limit={3} />
          </div>
        </div>
      </section>

      <section id="community" className="scroll-mt-24 border-y border-[var(--line)] bg-white">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">What connects us</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">A college education.<br />A lifelong sense of belonging.</h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {communityValues.map((value) => (
              <article className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-6 sm:p-7" key={value.number}>
                <span className="font-mono text-xs font-bold tracking-[0.18em] text-[var(--saffron)]">{value.number}</span>
                <h3 className="mt-5 font-serif text-2xl">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="stories" className="scroll-mt-24 mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--blue)]">The people who carry it forward</p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">Meet the LKC alumni.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[var(--muted)]">A growing circle of graduates, stories, and journeys that began at LKC.</p>
        </div>
        {alumni.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((alumnus) => <PublicAlumniCard alumnus={alumnus} key={alumnus.id} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-[var(--line)] bg-white p-8 sm:p-10">
            <p className="font-serif text-2xl">The first stories are on their way.</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">Profiles appear here after the administrator confirms consent and publishes them.</p>
          </div>
        )}
        {alumni.length > 0 ? (
          <div className="mt-9 text-center">
            <Link className="inline-flex rounded-full border border-[var(--line-strong)] bg-white px-5 py-3 text-sm font-bold text-[var(--blue)] transition hover:border-[var(--blue)]" href="/alumni">
              Explore the full alumni directory <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          </div>
        ) : null}
      </section>

      <footer className="border-t border-[var(--line)] bg-white px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <CollegeBrand subtitle="Learning · service · belonging" />
          <div className="flex flex-wrap gap-5 text-xs font-semibold text-[var(--muted)]">
            <Link className="hover:text-[var(--blue)]" href="/history">College history</Link>
            <Link className="hover:text-[var(--blue)]" href="/alumni">Alumni directory</Link>
            <Link className="hover:text-[var(--blue)]" href="/sign-in">Admin sign in</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
