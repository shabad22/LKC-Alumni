import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { isAuthConfigured } from "@/lib/admin-access";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string }>;
}) {
  const { setup } = await searchParams;
  const configured = isAuthConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[var(--line)] bg-white shadow-[0_30px_90px_-55px_rgba(66,34,37,0.45)] lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[var(--maroon)] p-10 text-white lg:flex">
          <div className="absolute -right-24 -top-20 size-80 rounded-full border border-white/15" />
          <div className="absolute -bottom-32 -left-16 size-80 rounded-full bg-[var(--maroon-dark)]" />
          <Link href="/" className="relative flex items-center gap-3 text-sm font-semibold">
            <span className="flex size-11 items-center justify-center rounded-full border border-white/25 font-bold">LKC</span>
            <span>Lyallpur Khalsa College</span>
          </Link>
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Alumni administration</p>
            <h1 className="mt-5 font-serif text-5xl leading-tight">Keep the stories close.</h1>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">Manage the people and memories that make the LKC alumni community.</p>
          </div>
          <p className="relative text-xs text-white/50">Private access for approved administrators.</p>
        </aside>

        <section className="p-7 sm:p-10 lg:p-14">
          <Link href="/" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Back to LKC Alumni</Link>
          <div className="mt-12 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Welcome back</p>
            <h2 className="mt-3 font-serif text-4xl">Admin sign in</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Sign in with an approved administrator email to manage alumni records.</p>
            {setup || !configured ? (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `ADMIN_EMAILS` in `.env.local` before using admin authentication.
              </div>
            ) : null}
            <AuthForm mode="sign-in" configured={configured} />
            <p className="mt-7 text-sm text-[var(--muted)]">First-time admin? <Link href="/sign-up" className="font-semibold text-[var(--maroon)] hover:underline">Set up the first account</Link></p>
            <p className="mt-8 text-xs leading-5 text-[var(--muted)]">New accounts are restricted to the email addresses listed in the server-side `ADMIN_EMAILS` setting.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
