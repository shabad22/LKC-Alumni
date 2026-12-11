import Image from "next/image";
import Link from "next/link";
import { driveImageUrl } from "@/lib/alumni-validation";

type PublicAlumniCardProps = {
  alumnus: {
    name: string;
    slug: string;
    photoUrl: string | null;
    department: string | null;
    batchLabel: string | null;
    currentDesignation: string | null;
    organization: string | null;
    currentLocation: string | null;
    journey: string | null;
  };
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function PublicAlumniCard({ alumnus }: PublicAlumniCardProps) {
  const photo = alumnus.photoUrl ? driveImageUrl(alumnus.photoUrl) : null;

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-[var(--line)] bg-white shadow-[0_18px_50px_-38px_rgba(66,34,37,0.55)] transition hover:-translate-y-1 hover:shadow-[0_24px_55px_-34px_rgba(66,34,37,0.5)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--sand)]">
        {photo ? (
          <Image
            alt={`${alumnus.name}, LKC alumnus`}
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={photo}
            unoptimized
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-[var(--maroon)] font-serif text-6xl text-[var(--gold-light)]">
            {initials(alumnus.name)}
          </div>
        )}
        {alumnus.batchLabel ? (
          <span className="absolute bottom-4 left-4 rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[var(--maroon)] shadow-sm">
            At LKC · {alumnus.batchLabel}
          </span>
        ) : null}
      </div>
      <div className="p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">
          {[alumnus.department, alumnus.currentLocation].filter(Boolean).join(" · ") || "LKC Alumni"}
        </p>
        <h3 className="mt-2 font-serif text-2xl leading-tight">{alumnus.name}</h3>
        {alumnus.currentDesignation || alumnus.organization ? (
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {[alumnus.currentDesignation, alumnus.organization].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {alumnus.journey ? (
          <p className="mt-4 line-clamp-3 text-sm leading-6 text-[var(--muted)]">{alumnus.journey}</p>
        ) : null}
        <Link
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--maroon)] hover:underline"
          href={`/alumni/${encodeURIComponent(alumnus.slug)}`}
        >
          Read their story <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
