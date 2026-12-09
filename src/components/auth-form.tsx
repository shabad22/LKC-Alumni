"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type AuthFormProps = {
  mode: "sign-in" | "sign-up";
  configured: boolean;
};

export function AuthForm({ mode, configured }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupCode, setSetupCode] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsPending(true);

    try {
      const result =
        mode === "sign-in"
          ? await authClient.signIn.email({ email, password, callbackURL: "/admin" })
          : await authClient.signUp.email(
              { name, email, password, adminSetupCode: setupCode, callbackURL: "/admin" } as Parameters<typeof authClient.signUp.email>[0],
            );

      if (result.error) {
        setError(result.error.message ?? "We could not complete that request. Check your details and try again.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Authentication is unavailable. Check the server configuration and try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
      {mode === "sign-up" ? (
        <>
          <label className="block text-sm font-medium">
            Name
            <input
              autoComplete="name"
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--maroon)]"
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
          <label className="block text-sm font-medium">
            Temporary admin setup code
            <input
              autoComplete="off"
              className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--maroon)]"
              onChange={(event) => setSetupCode(event.target.value)}
              required
              type="password"
              value={setupCode}
            />
          </label>
        </>
      ) : null}
      <label className="block text-sm font-medium">
        Email address
        <input
          autoComplete="email"
          className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--maroon)]"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[var(--maroon)]"
          minLength={8}
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </label>
      {error ? <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-800" role="alert">{error}</p> : null}
      <button
        className="w-full rounded-full bg-[var(--maroon)] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!configured || isPending}
        type="submit"
      >
        {isPending ? "Please wait…" : mode === "sign-in" ? "Sign in to admin" : "Create admin account"}
      </button>
    </form>
  );
}
