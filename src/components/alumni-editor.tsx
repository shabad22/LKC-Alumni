"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AdminMemoryPhotoUploader } from "@/components/admin-memory-photo-uploader";
import { AdminDriveMediaReplacer } from "@/components/admin-drive-media-replacer";
import type { alumni, alumniMedia } from "@/db/schema";
import type { AlumniSaveState } from "@/app/(protected)/admin/alumni/actions";

type RecordType = typeof alumni.$inferSelect & { media: (typeof alumniMedia.$inferSelect)[] };
type FormAction = (previous: AlumniSaveState, formData: FormData) => Promise<AlumniSaveState>;

export function AlumniEditor({
  record,
  action,
  mediaUploadInProgress = false,
}: {
  record?: RecordType;
  action: FormAction;
  mediaUploadInProgress?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const videoMedia = record?.media.filter((item) => item.mediaType === "video") ?? [];
  const audioMedia = record?.media.filter((item) => item.mediaType === "audio") ?? [];
  const videoCaption = videoMedia.find((item) => item.caption)?.caption;
  const mediaCaption = videoCaption ?? audioMedia.find((item) => item.caption)?.caption ?? "";

  return (
    <form action={formAction} className="space-y-7">
      {state.error ? <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800" role="alert">{state.error}</p> : null}
      {mediaUploadInProgress ? <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">This alumnus is still uploading photo, video, or audio files. You can review this draft, but editing and publishing are paused until the upload finishes. Refresh this page afterward.</p> : null}
      <fieldset className="m-0 min-w-0 space-y-7 border-0 p-0 disabled:opacity-75" disabled={mediaUploadInProgress}>
      <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Alumni profile</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium md:col-span-2">
            Full name <span className="text-[var(--maroon)]">*</span>
            <input autoComplete="name" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.name ?? ""} maxLength={200} name="name" required />
          </label>
          <label className="block text-sm font-medium">
            Department
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.department ?? ""} maxLength={200} name="department" placeholder="e.g. Computer Science" />
          </label>
          <label className="block text-sm font-medium">
            Study period at LKC
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.batchLabel ?? ""} maxLength={80} name="batchLabel" placeholder="e.g. 1998 to 2001 or 1998" />
          </label>
          <label className="block text-sm font-medium">
            Current designation
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.currentDesignation ?? ""} maxLength={240} name="currentDesignation" placeholder="e.g. Senior Executive" />
          </label>
          <label className="block text-sm font-medium">
            Organization / workplace
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.organization ?? ""} maxLength={240} name="organization" placeholder="Optional" />
          </label>
          <label className="block text-sm font-medium">
            Current location
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.currentLocation ?? ""} maxLength={240} name="currentLocation" placeholder="e.g. Jalandhar, India" />
          </label>
          <label className="block text-sm font-medium">
            Mobile number (optional)
            <input autoComplete="tel" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.mobileNumber ?? ""} maxLength={40} name="mobileNumber" placeholder="Include country code if possible" type="tel" />
          </label>
          <label className="block text-sm font-medium">
            Email address (optional)
            <input autoComplete="email" className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.contactEmail ?? ""} maxLength={254} name="contactEmail" placeholder="you@example.com" type="email" />
          </label>
          <label className="block text-sm font-medium">
            Photo link
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.photoUrl ?? ""} name="photoUrl" placeholder="Drive URL or /alumni-photos/name.jpg" />
            <span className="mt-1 block text-xs text-[var(--muted)]">Use a Google Drive link or a bundled photo from the alumni presentation.</span>
          </label>
          {record?.photoUrl ? <AdminDriveMediaReplacer label="profile photo" recordId={record.id} target="profile-photo" /> : null}
          <label className="block text-sm font-medium md:col-span-2">
            Alumni journey
            <textarea className="mt-2 min-h-36 w-full resize-y rounded-xl border border-[var(--line)] px-4 py-3 leading-6 outline-none focus:border-[var(--maroon)]" defaultValue={record?.journey ?? ""} maxLength={10000} name="journey" placeholder="Share the alumnus’s journey after college…" />
          </label>
          <label className="block text-sm font-medium">
            Source label
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.sourceLabel ?? ""} maxLength={200} name="sourceLabel" placeholder="e.g. UK Government biography, 2026" />
          </label>
          <label className="block text-sm font-medium">
            Source URL
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={record?.sourceUrl ?? ""} name="sourceUrl" placeholder="https://…" type="url" />
          </label>
        </div>
      </section>

      <AdminMemoryPhotoUploader existingCount={record?.media.filter((item) => item.mediaType === "photo").length ?? 0} recordId={record?.id} />

      <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Video and voice links</p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Add one Google Drive URL per line. Files stay in Drive; this record only stores links.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium">
            Video links
            <textarea className="mt-2 min-h-32 w-full resize-y rounded-xl border border-[var(--line)] px-4 py-3 text-sm leading-6 outline-none focus:border-[var(--maroon)]" defaultValue={videoMedia.map((item) => item.mediaUrl).join("\n")} name="videoUrls" placeholder="https://drive.google.com/file/d/…" />
          </label>
          {videoMedia.map((item, index) => <AdminDriveMediaReplacer key={item.id} label={`video ${index + 1}`} mediaId={item.id} recordId={record?.id} target="video" />)}
          <label className="block text-sm font-medium">
            Voice / audio links
            <textarea className="mt-2 min-h-32 w-full resize-y rounded-xl border border-[var(--line)] px-4 py-3 text-sm leading-6 outline-none focus:border-[var(--maroon)]" defaultValue={audioMedia.map((item) => item.mediaUrl).join("\n")} name="audioUrls" placeholder="https://drive.google.com/file/d/…" />
          </label>
          {audioMedia.map((item, index) => <AdminDriveMediaReplacer key={item.id} label={`audio ${index + 1}`} mediaId={item.id} recordId={record?.id} target="audio" />)}
          <label className="block text-sm font-medium md:col-span-2">
            Shared media caption (optional)
            <input className="mt-2 w-full rounded-xl border border-[var(--line)] px-4 py-3 outline-none focus:border-[var(--maroon)]" defaultValue={mediaCaption} maxLength={2000} name="mediaCaption" placeholder="A short caption for these recordings" />
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">Review and publish</p>
        {record?.submissionTokenExpiresAt ? (
          <p className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${record.publicationConsentGiven ? "border-emerald-200 bg-emerald-50 text-emerald-950" : "border-amber-200 bg-amber-50 text-amber-950"}`}>
            Alumni website consent: <strong>{record.publicationConsentGiven ? "Confirmed on submission" : "Not confirmed"}</strong>. The record cannot be published until this confirmation is recorded.
          </p>
        ) : null}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium">
            Consent status
            <select className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3" defaultValue={record?.consentStatus ?? "pending"} name="consentStatus">
              <option value="pending">Pending</option>
              <option value="granted">Granted</option>
              <option value="declined">Declined</option>
            </select>
          </label>
          <label className="block text-sm font-medium">
            Publication status
            <select className="mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3" defaultValue={record?.status ?? "draft"} name="status">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className="flex items-start gap-3 rounded-xl bg-[var(--paper)] p-4 text-sm leading-6 md:col-span-2">
            <input className="mt-1 size-4 accent-[var(--maroon)]" defaultChecked={record?.featured ?? false} name="featured" type="checkbox" value="true" />
            <span><span className="font-semibold">Feature on the website</span><span className="block text-xs text-[var(--muted)]">This will be used by the public home page when featured stories are implemented.</span></span>
          </label>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6">
          <Link className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--maroon)]" href={record ? `/admin/alumni/${record.id}` : "/admin/alumni"}>{record ? "Cancel and return to record" : "Cancel and return to list"}</Link>
          <button className="rounded-full bg-[var(--maroon)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:opacity-50" disabled={isPending} type="submit">{isPending ? "Saving…" : record ? "Save changes and preview" : "Save as draft and preview"}</button>
        </div>
      </section>
      </fieldset>
    </form>
  );
}
