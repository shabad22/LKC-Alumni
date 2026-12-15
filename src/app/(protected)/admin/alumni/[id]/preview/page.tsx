import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAlumniRecord } from "@/lib/alumni-data";
import { driveEmbedUrl, driveImageUrl } from "@/lib/alumni-validation";

export const metadata: Metadata = { title: "Alumni profile preview" };

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default async function AlumniPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const record = await getAlumniRecord(id);
  if (!record) notFound();
  const photo = record.photoUrl ? driveImageUrl(record.photoUrl) : null;
  const memoryPhotos = record.media.filter((item) => item.mediaType === "photo");
  const voiceAndVideo = record.media.filter((item) => item.mediaType !== "photo");

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link href={`/admin/alumni/${record.id}`} className="text-sm font-medium text-[var(--muted)] hover:text-[var(--maroon)]">← Edit record</Link>
          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Private preview</p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Profile preview</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Only administrators can access this preview. Public pages will show published records after Phase 3.</p>
        </div>
        <span className={`w-fit rounded-full px-3 py-2 text-xs font-semibold capitalize ${record.status === "published" ? "bg-emerald-100 text-emerald-900" : record.status === "archived" ? "bg-stone-200 text-stone-700" : "bg-amber-100 text-amber-900"}`}>{record.status}</span>
      </div>

      {record.status !== "published" || record.consentStatus !== "granted" ? (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          {record.consentStatus !== "granted" ? "Consent is not marked as granted, so this profile cannot be published." : "This record is not currently published."}
        </div>
      ) : null}

      <article className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-white">
        <header className="grid gap-7 bg-[var(--maroon)] p-7 text-white sm:grid-cols-[8rem_1fr] sm:items-center sm:p-10">
          {photo ? (
            <a className="relative flex size-32 items-center justify-center overflow-hidden rounded-3xl border border-white/25 bg-white/10 text-3xl font-semibold" href={record.photoUrl ? (record.photoUrl.startsWith("/") ? photo ?? undefined : record.photoUrl) : undefined} rel="noreferrer" target="_blank" title="Open profile photo">
              <Image alt={`${record.name} profile photo`} className="object-cover" fill sizes="8rem" src={photo} unoptimized />
            </a>
          ) : (
            <div className="flex size-32 items-center justify-center rounded-3xl border border-white/25 bg-white/10 font-serif text-4xl">{initials(record.name)}</div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">Lyallpur Khalsa College · Alumni</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{record.name}</h2>
            <p className="mt-3 text-sm text-white/75">{[record.department, record.batchLabel && `Studied at LKC · ${record.batchLabel}`].filter(Boolean).join(" · ") || "Department and study period not added"}</p>
          </div>
        </header>

        <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_17rem]">
          <div>
            <section>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">The journey</p>
              <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-[var(--muted)]">{record.journey || "A personal journey has not been added yet."}</p>
            </section>
            <section className="mt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Videos and voice notes</p>
              {voiceAndVideo.length ? (
                <div className="mt-5 space-y-6">
                  {voiceAndVideo.map((item) => {
                    const embedUrl = driveEmbedUrl(item.mediaUrl);
                    return (
                      <article className="overflow-hidden rounded-2xl border border-[var(--line)]" key={item.id}>
                        <div className="flex items-start justify-between gap-4 p-5">
                          <div>
                            {item.mediaType === "audio" ? <p className="font-semibold">Voice recording</p> : null}
                            {item.caption ? <p className={`${item.mediaType === "audio" ? "mt-2 " : ""}text-sm leading-6 text-[var(--muted)]`}>{item.caption}</p> : null}
                          </div>
                          <span className="rounded-full bg-[var(--paper)] px-3 py-1 text-xs capitalize text-[var(--muted)]">{item.mediaType}</span>
                        </div>
                        {embedUrl ? (
                          <iframe
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            className={`block w-full border-0 bg-black ${item.mediaType === "audio" ? "h-36" : "h-[24rem] sm:h-[28rem] lg:h-[32rem]"}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            src={embedUrl}
                            title={`${record.name} ${item.mediaType === "audio" ? "voice recording" : "video message"}`}
                          />
                        ) : (
                          <p className="mx-5 mb-5 rounded-xl bg-[var(--paper)] p-4 text-sm text-[var(--muted)]">This link cannot be embedded. Use the Drive link below to review it.</p>
                        )}
                        <div className="px-5 py-4">
                          <a className="text-sm font-semibold text-[var(--maroon)] hover:underline" href={item.mediaUrl} rel="noreferrer" target="_blank">Open in Google Drive ↗</a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--muted)]">No media links have been added.</p>
              )}
            </section>
            {memoryPhotos.length ? (
              <section className="mt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">College memories</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {memoryPhotos.map((item, index) => {
                    const imageUrl = driveImageUrl(item.mediaUrl);
                    return (
                      <a className="group overflow-hidden rounded-2xl border border-[var(--line)] bg-white" href={item.mediaUrl} key={item.id} rel="noreferrer" target="_blank">
                        {imageUrl ? <div className="relative aspect-[4/3] bg-[var(--sand)]"><Image alt={`${record.name} college memory ${index + 1}`} className="object-cover" fill sizes="(max-width: 640px) 100vw, 50vw" src={imageUrl} unoptimized /></div> : null}
                        <span className="block px-4 py-3 text-sm font-semibold text-[var(--maroon)] group-hover:underline">Open memory photo {index + 1} in Drive ↗</span>
                      </a>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl bg-[var(--paper)] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Current role</p>
              <p className="mt-2 font-semibold">{record.currentDesignation || "Not provided"}</p>
              {record.organization ? <p className="mt-1 text-sm text-[var(--muted)]">{record.organization}</p> : null}
            </div>
            <div className="rounded-2xl bg-[var(--paper)] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Based in</p>
              <p className="mt-2 font-semibold">{record.currentLocation || "Not provided"}</p>
            </div>
            <div className="rounded-2xl bg-[var(--paper)] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Consent</p>
              <p className="mt-2 font-semibold capitalize">{record.consentStatus}</p>
            </div>
            {record.sourceUrl ? <div className="rounded-2xl border border-[var(--line)] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">Profile source</p><p className="mt-2 font-semibold">{record.sourceLabel || "Source link"}</p><a className="mt-2 inline-block text-sm font-semibold text-[var(--blue)] hover:underline" href={record.sourceUrl} rel="noreferrer" target="_blank">Open source ↗</a></div> : null}
            {record.photoUrl ? <a className="block text-sm font-semibold text-[var(--maroon)] hover:underline" href={record.photoUrl} rel="noreferrer" target="_blank">Open profile photo ↗</a> : null}
            <Link className="block rounded-full bg-[var(--maroon)] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[var(--maroon-dark)]" href={`/admin/alumni/${record.id}`}>Edit this profile</Link>
          </aside>
        </div>
      </article>
    </div>
  );
}
