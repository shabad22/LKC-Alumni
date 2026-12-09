"use client";

import type { FormEvent } from "react";

export function DeleteAlumniButton({ action }: { action: (formData: FormData) => void | Promise<void> }) {
  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Permanently delete this alumni record and its media links? This cannot be undone.")) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} onSubmit={confirmDelete}>
      <button className="rounded-full border border-red-200 px-5 py-3 text-sm font-semibold text-red-800 transition hover:bg-red-50" type="submit">Delete record</button>
    </form>
  );
}
