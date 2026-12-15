import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { getPublishedAlumniRecord } from "@/lib/alumni-data";
import { driveEmbedUrl, driveImageUrl } from "@/lib/alumni-validation";

type AlumniProfilePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: AlumniProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublishedAlumniRecord(slug);
  return { title: record?.name ?? "Alumni story" };
}

export default async function AlumniProfilePage({ params }: AlumniProfilePageProps) {
  await connection();
  const { slug } = await params;
  const record = await getPublishedAlumniRecord(slug);
  if (!record) notFound();

  const photo = record.photoUrl ? driveImageUrl(record.photoUrl) : null;
  const journeyParagraphs = record.journey?.split(/\n\s*\n/).filter(Boolean) ?? [];
  const memoryPhotos = record.media.filter((item) => item.mediaType === "photo");
  const voiceAndVideo = record.media.filter((item) => item.mediaType !== "photo");

  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PublicHeader />
      <article className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16">
        <div className="grid gap-9 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-center">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-[2rem] bg-[var(--maroon)] text-white">
            {photo ? (
              <Image alt={`${record.name}, LKC alumnus`} className="object-cover" fill priority sizes="(max-width: 768px) 100vw, 40vw" src={photo} unoptimized />
            ) : (
              <div className="flex size-full items-center justify-center font-serif text-7xl text-[var(--gold-light)]">
                {record.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">Lyallpur Khalsa College · Alumni story</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">{record.name}</h1>
            <p className="mt-5 text-lg leading-7 text-[var(--muted)]">
              {[record.department, record.batchLabel ? `Studied at LKC · ${record.batchLabel}` : null].filter(Boolean).join(" · ")}
            </p>
            {record.currentDesignation || record.organization ? (
              <p className="mt-3 font-medium">
                {[record.currentDesignation, record.organization].filter(Boolean).join(" · ")}
              </p>
            ) : null}
            {record.currentLocation ? <p className="mt-2 text-sm text-[var(--muted)]">Based in {record.currentLocation}</p> : null}
          </div>
        </div>

        {journeyParagraphs.length ? (
          <section className="mt-14 rounded-[1.75rem] border border-[var(--line)] bg-white p-7 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">The journey</p>
            <h2 className="mt-3 font-serif text-3xl">From LKC to what came next</h2>
            <div className="mt-6 space-y-4 text-base leading-8 text-[var(--muted)]">
              {journeyParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </section>
        ) : null}

        {memoryPhotos.length ? (
          <section className="mt-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">College memories</p>
            <h2 className="mt-3 font-serif text-3xl">Moments from LKC</h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {memoryPhotos.map((item, index) => {
                const imageUrl = driveImageUrl(item.mediaUrl);
                return imageUrl ? (
                  <a className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--sand)]" href={item.mediaUrl} key={item.id} rel="noreferrer" target="_blank">
                    <Image alt={`${record.name} college memory ${index + 1}`} className="object-cover transition duration-500 group-hover:scale-[1.03]" fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" src={imageUrl} unoptimized />
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[var(--ink)]">Open photo ↗</span>
                  </a>
                ) : null;
              })}
            </div>
          </section>
        ) : null}

        {voiceAndVideo.length ? (
          <section className="mt-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--maroon)]">In their own words</p>
            <h2 className="mt-3 font-serif text-3xl">Watch and listen</h2>
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {voiceAndVideo.map((item) => {
                const embedUrl = driveEmbedUrl(item.mediaUrl);
                return (
                  <article className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white" key={item.id}>
                    {item.mediaType === "audio" || item.caption ? (
                      <div className="border-b border-[var(--line)] px-5 py-4">
                        {item.mediaType === "audio" ? <p className="font-semibold">Voice recording</p> : null}
                        {item.caption ? <p className={`${item.mediaType === "audio" ? "mt-1 " : ""}text-sm leading-6 text-[var(--muted)]`}>{item.caption}</p> : null}
                      </div>
                    ) : null}
                    {embedUrl ? (
                      item.mediaType === "video" ? (
                        <video
                          className="block aspect-video w-full bg-black object-contain"
                          controls
                          controlsList="nodownload"
                          disablePictureInPicture
                          playsInline
                          preload="metadata"
                          title={`${record.name} video message`}
                        >
                          <source src={`/api/alumni-video/${encodeURIComponent(item.id)}`} />
                        </video>
                      ) : (
                        <iframe
                          allow="autoplay; encrypted-media"
                          className="block h-36 w-full border-0 bg-black"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          src={embedUrl}
                          title={`${record.name} voice recording`}
                        />
                      )
                    ) : (
                      <div className="p-5 text-sm text-[var(--muted)]">This Drive link cannot be embedded.</div>
                    )}
                    {item.mediaType === "audio" ? <div className="px-5 py-4"><a className="text-sm font-semibold text-[var(--maroon)] hover:underline" href={item.mediaUrl} rel="noreferrer" target="_blank">Open in Google Drive ↗</a></div> : null}
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {record.sourceUrl ? (
          <p className="mt-10 border-t border-[var(--line)] pt-5 text-sm leading-6 text-[var(--muted)]">
            Profile reference: <a className="font-semibold text-[var(--blue)] underline underline-offset-4" href={record.sourceUrl} rel="noreferrer" target="_blank">{record.sourceLabel || "Open source"} ↗</a>
          </p>
        ) : null}
      </article>
    </main>
  );
}
