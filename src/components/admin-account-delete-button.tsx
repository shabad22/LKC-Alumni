"use client";

import { useActionState } from "react";
import type { AdminAccountState } from "@/app/(protected)/admin/users/actions";

type FormAction = (previous: AdminAccountState, formData: FormData) => Promise<AdminAccountState>;

export function AdminAccountDeleteButton({ email, userId, action }: { email: string; userId: string; action: FormAction }) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form action={formAction} onSubmit={(event) => {
        if (!window.confirm(`Delete the administrator account for ${email}? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}>
        <input name="userId" type="hidden" value={userId} />
        <button className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50" disabled={isPending} type="submit">
          {isPending ? "Deleting…" : "Delete admin"}
        </button>
      </form>
      {state.error ? <span className="text-xs text-red-800" role="alert">{state.error}</span> : null}
      {state.message ? <span className="text-xs text-emerald-800" role="status">{state.message}</span> : null}
    </div>
  );
}
