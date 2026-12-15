"use client";

import { useActionState } from "react";
import type { AdminAccountState } from "@/app/(protected)/admin/users/actions";

type FormAction = (previous: AdminAccountState, formData: FormData) => Promise<AdminAccountState>;

export function AdminAccountForm({ action }: { action: FormAction }) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
      <div>
        <h2 className="font-serif text-2xl">Create an administrator</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">This account can sign in to the private admin panel. Public account creation remains disabled.</p>
      </div>
      {state.error ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">{state.error}</p> : null}
      {state.message ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">{state.message}</p> : null}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block text-sm font-medium">
          Full name
          <input autoComplete="name" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" maxLength={120} name="name" required />
        </label>
        <label className="block text-sm font-medium">
          Email address
          <input autoComplete="email" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" maxLength={254} name="email" required type="email" />
        </label>
        <label className="block text-sm font-medium">
          Temporary password
          <input autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" minLength={12} maxLength={128} name="password" required type="password" />
          <span className="mt-1 block text-xs text-[var(--muted)]">Use at least 12 characters and share it securely.</span>
        </label>
        <label className="block text-sm font-medium">
          Confirm password
          <input autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" minLength={12} maxLength={128} name="passwordConfirmation" required type="password" />
        </label>
      </div>
      <button className="rounded-full bg-[var(--maroon)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:cursor-not-allowed disabled:opacity-60" disabled={isPending} type="submit">
        {isPending ? "Creating account…" : "Create admin account"}
      </button>
    </form>
  );
}
