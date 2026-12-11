"use client";

import { useActionState } from "react";
import type { AdminAccountState } from "@/app/(protected)/admin/users/actions";

type FormAction = (previous: AdminAccountState, formData: FormData) => Promise<AdminAccountState>;

export function AdminPasswordResetForm({ userId, action }: { userId: string; action: FormAction }) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="mt-3 grid w-full max-w-2xl gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <input name="userId" type="hidden" value={userId} />
      <label className="block min-w-0 text-xs font-medium text-[var(--muted)]">
        New password
        <input
          autoComplete="new-password"
          className="mt-1 w-full min-w-0 rounded-xl border border-[var(--line)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--maroon)]"
          maxLength={128}
          minLength={12}
          name="password"
          required
          type="password"
        />
      </label>
      <label className="block min-w-0 text-xs font-medium text-[var(--muted)]">
        Confirm new password
        <input
          autoComplete="new-password"
          className="mt-1 w-full min-w-0 rounded-xl border border-[var(--line)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--maroon)]"
          maxLength={128}
          minLength={12}
          name="passwordConfirmation"
          required
          type="password"
        />
      </label>
      <button
        className="w-full rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--maroon)] hover:text-[var(--maroon)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Updating…" : "Set password"}
      </button>
      {state.error ? <p className="text-xs text-red-800 sm:col-span-3" role="alert">{state.error}</p> : null}
      {state.message ? <p className="text-xs text-emerald-800 sm:col-span-3" role="status">{state.message}</p> : null}
    </form>
  );
}
