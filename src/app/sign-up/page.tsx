import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { isAdminSetupConfigured } from "@/lib/admin-access";

export const metadata: Metadata = { title: "Create an admin account" };

export default function SignUpPage() {
  const configured = isAdminSetupConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--paper)] px-5 py-12">
      <section className="w-full max-w-xl rounded-[2rem] border border-[var(--line)] bg-white p-7 shadow-[0_30px_90px_-55px_rgba(66,34,37,0.45)] sm:p-12">
        <Link href="/sign-in" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Back to sign in</Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Administrator access</p>
        <h1 className="mt-3 font-serif text-4xl">Create an admin account</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">The initial account requires an approved email address and the temporary setup code configured on the server.</p>
        {!configured ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            Configure the Neon connection, Better Auth secret and URL, an approved `ADMIN_EMAILS` list, and `ADMIN_SETUP_CODE` in `.env.local` before creating an admin account.
          </div>
        ) : null}
        <AuthForm mode="sign-up" configured={configured} />
      </section>
    </main>
  );
}
