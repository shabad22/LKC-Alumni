"use client";

import { useState } from "react";

export function CopyContactEmail() {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function copyEmail() {
    setError("");
    try {
      await navigator.clipboard.writeText("office@lkc.ac.in");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Please select and copy the email address shown above.");
    }
  }

  return (
    <div>
      <button className="rounded-full border border-[var(--line-strong)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] transition hover:border-[var(--blue)] hover:text-[var(--blue)]" onClick={() => void copyEmail()} type="button">
        {copied ? "Email address copied" : "Copy email address"}
      </button>
      {error ? <p className="mt-2 text-xs text-[var(--muted)]" role="status">{error}</p> : null}
    </div>
  );
}
