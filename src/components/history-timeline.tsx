import { collegeHistory } from "@/lib/college-history";

type HistoryTimelineProps = { limit?: number };

export function HistoryTimeline({ limit }: HistoryTimelineProps) {
  const entries = typeof limit === "number" ? collegeHistory.slice(0, limit) : collegeHistory;

  return (
    <ol className="relative ml-3 border-l border-[var(--line-strong)]">
      {entries.map((entry) => (
        <li className="relative pb-9 pl-8 last:pb-0 sm:pl-10" key={entry.year}>
          <span className="absolute -left-[0.53rem] top-1 flex size-4 items-center justify-center rounded-full border-4 border-white bg-[var(--saffron)] shadow-[0_0_0_1px_var(--saffron)]" />
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[var(--blue-wash)] px-3 py-1 font-mono text-sm font-bold tracking-wide text-[var(--blue)]">{entry.year}</span>
            <span className="text-xs font-semibold uppercase tracking-[0.13em] text-[var(--muted)]">{entry.place}</span>
          </div>
          <h3 className="mt-3 font-serif text-2xl text-[var(--ink)]">{entry.title}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">{entry.description}</p>
        </li>
      ))}
    </ol>
  );
}
