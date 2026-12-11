"use client";

import { useActionState } from "react";
import type { AdminAccountState } from "@/app/(protected)/admin/users/actions";

type FormAction = (previous: AdminAccountState, formData: FormData) => Promise<AdminAccountState>;

export function AdminEmailForm({
  userId,
  currentEmail,
  primaryEmail,
  isPrimary,
  action,
}: {
  userId: string;
  currentEmail: string;
  primaryEmail: string;
  isPrimary: boolean;
  action: FormAction;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const value = isPrimary ? primaryEmail : currentEmail;

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input name="userId" type="hidden" value={userId} />
      <label className="sr-only" htmlFor={`admin-email-${userId}`}>Administrator email</label>
      <input
        autoComplete="email"
        className="w-64 rounded-full border border-[var(--line)] px-3 py-1.5 text-xs outline-none focus:border-[var(--maroon)]"
        defaultValue={value}
        id={`admin-email-${userId}`}
        maxLength={254}
        name="email"
        required
        type="email"
      />
      <button className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs font-semibold transition hover:bg-[var(--paper)] disabled:cursor-not-allowed disabled:opacity-50" disabled={isPending} type="submit">
        {isPending ? "Saving…" : "Update email"}
      </button>
      {state.error ? <span className="text-xs text-red-800" role="alert">{state.error}</span> : null}
      {state.message ? <span className="text-xs text-emerald-800" role="status">{state.message}</span> : null}
    </form>
  );
}
