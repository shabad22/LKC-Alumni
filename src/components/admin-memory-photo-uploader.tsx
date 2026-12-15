"use client";

import { useRef, useState } from "react";

const maxPhotoSize = 15 * 1024 * 1024;
const photoKinds = ["memory-photo-1", "memory-photo-2", "memory-photo-3", "memory-photo-4", "memory-photo-5"] as const;

export function AdminMemoryPhotoUploader({ recordId, existingCount }: { recordId?: string; existingCount: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [addedNames, setAddedNames] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const remaining = Math.max(0, 5 - existingCount - addedNames.length);

  async function uploadSelected(files: FileList | null) {
    const selected = Array.from(files ?? []);
    if (!selected.length) return;
    if (selected.length > remaining) {
      setError(`Choose up to ${remaining} more ${remaining === 1 ? "photo" : "photos"}.`);
      return;
    }
    const invalid = selected.find((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > maxPhotoSize);
    if (invalid) {
      setError("Each photo must be JPG, PNG, or WebP and no larger than 15 MB.");
      return;
    }
    if (!recordId) {
      setError("Save the alumni record first, then edit it to upload memory photos.");
      return;
    }

    setError("");
    setMessage("");
    setUploading(true);
    try {
      for (const [index, file] of selected.entries()) {
        const slot = existingCount + addedNames.length + index;
        const startResponse = await fetch(`/api/admin/alumni/${encodeURIComponent(recordId)}/memory-photos`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ kind: photoKinds[slot], name: file.name, mimeType: file.type, byteSize: file.size }),
        });
        const start = await startResponse.json() as { error?: string; uploadId?: string; chunkSize?: number; nextOffset?: number; complete?: boolean };
        if (start.complete) continue;
        if (!startResponse.ok || !start.uploadId || !start.chunkSize) throw new Error(start.error ?? "Could not start the photo upload.");

        let offset = start.nextOffset ?? 0;
        while (offset < file.size) {
          const end = Math.min(offset + start.chunkSize, file.size);
          const response = await fetch(`/api/story-uploads/${encodeURIComponent(start.uploadId)}`, {
            method: "PUT",
            headers: {
              "content-type": file.type,
              "content-range": `bytes ${offset}-${end - 1}/${file.size}`,
              "x-upload-token": "admin-session-upload",
            },
            body: file.slice(offset, end),
          });
          const result = await response.json() as { error?: string; complete?: boolean; nextOffset?: number };
          if (!response.ok) throw new Error(result.error ?? "The photo upload was interrupted.");
          if (result.complete) {
            offset = file.size;
          } else if (typeof result.nextOffset === "number" && result.nextOffset > offset && result.nextOffset <= file.size) {
            offset = result.nextOffset;
          } else {
            throw new Error("The upload server returned an invalid resume position.");
          }
        }
        setAddedNames((current) => [...current, file.name]);
      }
      setMessage("Memory photos are saved privately in the Pending Drive folder. Save the profile to apply its review and publication status.");
      if (input.current) input.current.value = "";
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The photo upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--maroon)]">College memories</p>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Upload up to five JPG, PNG, or WebP photos from the alumnus’s time at LKC. Each photo can be up to 15 MB.</p>
      {existingCount ? <p className="mt-3 text-sm font-medium">{existingCount} of 5 memory photos already attached.</p> : null}
      {addedNames.length ? <ul className="mt-3 list-inside list-disc text-sm text-[var(--muted)]">{addedNames.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}</ul> : null}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" className="sr-only" disabled={!remaining || uploading} multiple onChange={(event) => void uploadSelected(event.currentTarget.files)} ref={input} type="file" />
        <button className="rounded-full bg-[var(--maroon)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--maroon-dark)] disabled:cursor-not-allowed disabled:opacity-50" disabled={!remaining || uploading || !recordId} onClick={() => input.current?.click()} type="button">
          {uploading ? "Uploading photos…" : remaining ? "Choose memory photos" : "Five photos attached"}
        </button>
        {!recordId ? <span className="text-xs text-[var(--muted)]">Save this record first, then edit it to add photos.</span> : null}
      </div>
      {error ? <p className="mt-3 text-sm font-medium text-red-700" role="alert">{error}</p> : null}
      {message ? <p className="mt-3 text-sm leading-6 text-emerald-800" role="status">{message}</p> : null}
    </section>
  );
}
