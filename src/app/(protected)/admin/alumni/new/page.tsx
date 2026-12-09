import type { Metadata } from "next";
import Link from "next/link";
import { AlumniEditor } from "@/components/alumni-editor";
import { createAlumni } from "@/app/(protected)/admin/alumni/actions";

export const metadata: Metadata = { title: "Add an alumnus" };

export default function NewAlumniPage() {
  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/alumni" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Alumni records</Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">New record</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Add an alumnus</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Save as a draft, review the profile, then publish when consent and details are ready.</p>
      </div>
      <AlumniEditor action={createAlumni} />
    </div>
  );
}
