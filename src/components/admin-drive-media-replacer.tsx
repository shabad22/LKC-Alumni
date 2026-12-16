"use client";

import { useRef, useState } from "react";

const CHUNK_LIMIT = 4 * 1024 * 1024;

export function AdminDriveMediaReplacer({ recordId, target, mediaId, label }: { recordId?: string; target: "profile-photo" | "video" | "audio"; mediaId?: string; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function replace(file?: File) {
    if (!file || !recordId) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/alumni/${encodeURIComponent(recordId)}/replace-media`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target, mediaId, fileName: file.name, mimeType: file.type, byteSize: file.size }),
      });
      const start = await response.json() as { error?: string; uploadId?: string; chunkSize?: number };
      if (!response.ok || !start.uploadId) throw new Error(start.error ?? "Could not start the replacement upload.");

      let offset = 0;
      while (offset < file.size) {
        const end = Math.min(offset + Math.min(start.chunkSize ?? CHUNK_LIMIT, CHUNK_LIMIT), file.size);
        const chunk = await fetch(`/api/story-uploads/${encodeURIComponent(start.uploadId)}`, {
          method: "PUT",
          headers: {
            "content-type": file.type,
            "content-range": `bytes ${offset}-${end - 1}/${file.size}`,
            "x-upload-token": "admin-session-upload",
          },
          body: file.slice(offset, end),
        });
        const result = await chunk.json() as { error?: string; complete?: boolean; nextOffset?: number };
        if (!chunk.ok) throw new Error(result.error ?? "The replacement upload was interrupted.");
        if (result.complete) offset = file.size;
        else if (typeof result.nextOffset === "number" && result.nextOffset > offset && result.nextOffset <= file.size) offset = result.nextOffset;
        else throw new Error("The upload server returned an invalid resume position.");
      }
      setMessage("Replaced in Google Drive. The public link is unchanged.");
      if (input.current) input.current.value = "";
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not replace this file.");
    } finally {
      setBusy(false);
    }
  }

  const isPhoto = target === "profile-photo";
  const isAudio = target === "audio";
  const accept = isPhoto ? "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" : isAudio ? "audio/mp4,audio/x-m4a,audio/mpeg,audio/wav,audio/ogg,audio/webm,.m4a,.mp3,.wav,.ogg,.webm" : "video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm";
  const fileGuidance = isPhoto ? "JPG, PNG, or WebP, up to 15 MB." : isAudio ? "M4A, MP3, WAV, OGG, or WebM, up to 200 MB." : "MP4, MOV, or WebM, up to 200 MB.";
  return (
    <div className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4">
      <p className="text-sm font-semibold">Replace {label} in place</p>
      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
        {fileGuidance} This updates the existing Drive file and keeps its public link.
      </p>
      <input accept={accept} className="sr-only" disabled={busy} onChange={(event) => void replace(event.currentTarget.files?.[0])} ref={input} type="file" />
      <button className="mt-3 rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-semibold transition hover:border-[var(--maroon)] disabled:opacity-50" disabled={busy || !recordId} onClick={() => input.current?.click()} type="button">
        {busy ? "Replacing…" : "Choose replacement file"}
      </button>
      {error ? <p className="mt-2 text-sm text-red-700" role="alert">{error}</p> : null}
      {message ? <p className="mt-2 text-sm text-emerald-800" role="status">{message}</p> : null}
    </div>
  );
}
