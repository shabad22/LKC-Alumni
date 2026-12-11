import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlumniEditor } from "@/components/alumni-editor";
import { DeleteAlumniButton } from "@/components/delete-alumni-button";
import { deleteAlumni, updateAlumni } from "@/app/(protected)/admin/alumni/actions";
import { getAlumniRecord } from "@/lib/alumni-data";
import { isPrimaryAdminAccount } from "@/lib/admin-import-cleanup";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "Edit alumni record" };

export default async function EditAlumniPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const currentAdmin = await requireAdmin();
  const canDelete = await isPrimaryAdminAccount(currentAdmin.id);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const record = await getAlumniRecord(id);
  if (!record) notFound();

  return (
    <div>
      <div className="mb-8">
        <Link href="/admin/alumni" className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Alumni records</Link>
        <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Edit record</p>
            <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{record.name}</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">Public profile slug: <code className="rounded bg-white px-2 py-1">{record.slug}</code></p>
          </div>
          <Link className="rounded-full border border-[var(--line)] bg-white px-5 py-3 text-sm font-semibold hover:border-[var(--maroon)] hover:text-[var(--maroon)]" href={`/admin/alumni/${record.id}/preview`}>Preview profile</Link>
        </div>
      </div>
      <AlumniEditor action={updateAlumni.bind(null, record.id)} record={record} />
      {canDelete ? (
        <div className="mt-8 flex justify-end border-t border-[var(--line)] pt-6">
          <DeleteAlumniButton action={deleteAlumni.bind(null, record.id)} />
        </div>
      ) : null}
    </div>
  );
}
