"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    let savedTheme: string | null = null;
    try {
      savedTheme = window.localStorage.getItem("lkc-theme");
    } catch {
      // The toggle still works for this visit when browser storage is disabled.
    }
    const initialTheme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = initialTheme;
    setTheme(initialTheme);
    const syncTheme = (event: Event) => {
      const updatedTheme = (event as CustomEvent<"light" | "dark">).detail;
      if (updatedTheme === "light" || updatedTheme === "dark") setTheme(updatedTheme);
    };
    window.addEventListener("lkc-theme-change", syncTheme);
    return () => window.removeEventListener("lkc-theme-change", syncTheme);
  }, []);

  function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem("lkc-theme", nextTheme);
    } catch {
      // Keep the selected mode active for this page even if it cannot persist.
    }
    window.dispatchEvent(new CustomEvent("lkc-theme-change", { detail: nextTheme }));
    setTheme(nextTheme);
  }

  const nextLabel = theme === "dark" ? "light" : "dark";

  return (
    <button
      aria-label={`Switch to ${nextLabel} mode`}
      className="site-theme-toggle inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--blue)] hover:bg-[var(--blue-wash)] sm:text-sm"
      onClick={toggleTheme}
      type="button"
    >
      {theme === "dark" ? (
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="4" />
          <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      ) : (
        <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.4 15.2A8.5 8.5 0 0 1 8.8 3.6 8.6 8.6 0 1 0 20.4 15.2Z" />
        </svg>
      )}
      <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
