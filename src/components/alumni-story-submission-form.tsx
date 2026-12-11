"use client";

import { useActionState } from "react";
import type { AlumniStorySubmissionState } from "@/app/share-story/actions";

type FormAction = (previous: AlumniStorySubmissionState, formData: FormData) => Promise<AlumniStorySubmissionState>;

const fieldClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--blue)] focus:ring-2 focus:ring-[var(--blue)]/10";

export function AlumniStorySubmissionForm({ action }: { action: FormAction }) {
  const [state, formAction, isPending] = useActionState(action, {});

  if (state.success) {
    return (
      <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7 sm:p-9" role="status">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800" aria-hidden="true">✓</span>
        <h2 className="mt-5 font-serif text-3xl text-[var(--ink)]">Your story is with the LKC team.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-emerald-950">It has been saved privately as a draft. An administrator will review it. It will appear on the website only after the college approves it, confirms publication consent, and publishes it.</p>
      </section>
    );
  }

  return (
    <form action={formAction} className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(7,61,92,0.45)] sm:p-9">
      {state.error ? <p className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800" role="alert">{state.error}</p> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">
          Full name <span className="text-[var(--saffron)]">*</span>
          <input autoComplete="name" className={fieldClass} maxLength={200} name="name" placeholder="Your name as an LKC alumnus/a" required />
        </label>
        <label className="block text-sm font-semibold">
          Passing batch / year <span className="text-[var(--saffron)]">*</span>
          <input className={fieldClass} maxLength={80} name="batchLabel" placeholder="e.g. 1998 or 1998–2001" required />
        </label>
        <label className="block text-sm font-semibold">
          Department
          <input className={fieldClass} maxLength={200} name="department" placeholder="e.g. Computer Science" />
        </label>
        <label className="block text-sm font-semibold">
          Current designation <span className="text-[var(--saffron)]">*</span>
          <input className={fieldClass} maxLength={240} name="currentDesignation" placeholder="Your role or professional title" required />
        </label>
        <label className="block text-sm font-semibold">
          Organization / workplace
          <input className={fieldClass} maxLength={240} name="organization" placeholder="Where you work (optional)" />
        </label>
        <label className="block text-sm font-semibold sm:col-span-2">
          Current location
          <input className={fieldClass} maxLength={240} name="currentLocation" placeholder="City, country (optional)" />
        </label>
        <label className="block text-sm font-semibold sm:col-span-2">
          Your LKC journey <span className="text-[var(--saffron)]">*</span>
          <textarea className={`${fieldClass} min-h-48 resize-y leading-7`} maxLength={10000} name="journey" placeholder="What do you remember most about LKC? What has your journey been since graduation?" required />
          <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">Up to 10,000 characters. You can include your studies, mentors, memories, career, and what LKC means to you.</span>
        </label>
      </div>

      <label className="mt-6 flex items-start gap-3 rounded-2xl bg-[var(--blue-wash)] p-4 text-sm leading-6 text-[var(--blue-deep)]">
        <input className="mt-1 size-4 shrink-0 accent-[var(--blue)]" name="submissionConsent" required type="checkbox" value="yes" />
        <span>I confirm these details are accurate and agree to submit them to Lyallpur Khalsa College for review. I understand this story stays private until an administrator approves it, confirms publication consent, and publishes it.</span>
      </label>

      <div aria-hidden="true" className="sr-only">
        <label>Leave this field empty<input autoComplete="off" name="website" tabIndex={-1} /></label>
      </div>

      <button className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-[var(--blue)] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[var(--blue-deep)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto" disabled={isPending} type="submit">
        {isPending ? "Submitting your story…" : "Submit story for review"}
      </button>
      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">All submissions start as private drafts with consent marked pending. Submission does not publish your story.</p>
    </form>
  );
}
