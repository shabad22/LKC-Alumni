"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { CollegeBrand } from "@/components/college-brand";
import { ThemeToggle } from "@/components/theme-toggle";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/history", label: "College history" },
  { href: "/alumni", label: "Alumni" },
  { href: "/share-story", label: "Share your story" },
  { href: "/#community", label: "Our values" },
  { href: "/#stories", label: "Alumni stories" },
];

function LinkPendingIndicator({ mobile = false }: { mobile?: boolean }) {
  const { pending } = useLinkStatus();

  return (
    <span aria-hidden="true" className={`navigation-link-feedback ${mobile ? "navigation-link-feedback-mobile" : ""} ${pending ? "navigation-link-feedback-pending" : ""}`}>
      {pending ? <><span className="navigation-progress-spinner" />{mobile ? <span>Opening…</span> : null}</> : null}
    </span>
  );
}

export function PublicHeader() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !href.startsWith("/#") && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:gap-5 sm:px-8 sm:py-3">
        <CollegeBrand />

        <nav className="hidden items-center gap-6 text-sm font-semibold text-[var(--muted)] lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`public-nav-link ${isActive(item.href) ? "public-nav-link-active" : ""}`}
              href={item.href}
              key={item.href}
            >
              <span>{item.label}</span>
              <LinkPendingIndicator />
            </Link>
          ))}
          <Link className="rounded-full bg-[var(--blue)] px-5 py-2.5 text-white transition hover:bg-[var(--maroon-dark)]" href="/sign-in">
            Admin sign in
          </Link>
          <ThemeToggle />
        </nav>

        <details className="group relative lg:hidden">
          <summary
            aria-label="Open main navigation"
            className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] shadow-sm transition hover:border-[var(--blue)] hover:bg-[var(--blue-wash)] hover:text-[var(--blue)] focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden"
          >
            <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            Menu
          </summary>
          <nav
            aria-label="Main navigation"
            className="absolute right-0 top-[calc(100%+0.75rem)] z-50 grid w-64 gap-1 rounded-2xl border border-[var(--line)] bg-white p-2.5 text-sm font-semibold text-[var(--ink)] shadow-xl shadow-[var(--blue-deep)]/15"
          >
            {navigation.map((item) => (
              <Link
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`public-nav-link-mobile inline-flex items-center justify-between ${isActive(item.href) ? "public-nav-link-mobile-active" : ""}`}
                href={item.href}
                key={item.href}
              >
                <span>{item.label}</span>
                <LinkPendingIndicator mobile />
              </Link>
            ))}
            <Link className="mt-1 rounded-xl bg-[var(--blue)] px-4 py-3 text-center text-white transition hover:bg-[var(--maroon-dark)]" href="/sign-in">
              Admin sign in
            </Link>
            <div className="px-2 py-2"><ThemeToggle /></div>
          </nav>
        </details>
      </div>
    </header>
    <a
      aria-label="Request an alumni profile update by email"
      className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[var(--blue-deep)] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-[var(--blue)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blue)] sm:bottom-7 sm:right-7 sm:px-5"
      href={`mailto:office@lkc.ac.in?subject=${encodeURIComponent("Alumni profile update request")}&body=${encodeURIComponent("Hello LKC Alumni team,\n\nI would like to request an update to my alumni profile.\n\nFull name:\nProfile link (if available):\nChanges requested (photo, video, audio, journey, or other):\n\nI will attach any replacement photo, audio, or video file to this email.\n\nThank you.")}`}
    >
      <svg aria-hidden="true" className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6.75A2.25 2.25 0 0 1 5.25 4.5h13.5A2.25 2.25 0 0 1 21 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 17.25V6.75Zm.75-.75L12 12l8.25-6" />
      </svg>
      <span className="sm:hidden">Profile help</span>
      <span className="hidden sm:inline">Request a profile update</span>
    </a>
    </>
  );
}
