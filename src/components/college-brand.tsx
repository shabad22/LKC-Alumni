import Image from "next/image";
import Link from "next/link";

type CollegeBrandProps = {
  href?: string;
  subtitle?: string;
  variant?: "light" | "dark";
};

export function CollegeBrand({
  href = "/",
  subtitle = "Alumni community",
  variant = "light",
}: CollegeBrandProps) {
  const isLight = variant === "light";

  return (
    <Link aria-label="Lyallpur Khalsa College Alumni home" className="flex min-w-0 items-center gap-3" href={href}>
      <Image
        alt="Lyallpur Khalsa College crest"
        className="size-12 shrink-0 rounded-full bg-white object-contain ring-1 ring-black/5 sm:size-14"
        height={64}
        src="/lkc-logo.png"
        width={64}
      />
      <span className="min-w-0 leading-tight">
        <span className={`block truncate text-sm font-bold sm:text-base ${isLight ? "text-[var(--ink)]" : "text-white"}`}>
          Lyallpur Khalsa College
        </span>
        <span className={`mt-1 block truncate text-xs ${isLight ? "text-[var(--muted)]" : "text-white/70"}`}>
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
