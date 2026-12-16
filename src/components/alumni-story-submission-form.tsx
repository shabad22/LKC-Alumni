"use client";

import { startTransition, useActionState, useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { AlumniStorySubmissionState } from "@/app/share-story/actions";
import { OnDeviceTranscription } from "@/components/on-device-transcription";
import { getStoryMediaKind, getStoryMediaMimeType, getStoryPhotoMimeType } from "@/lib/story-media";

type FormAction = (previous: AlumniStorySubmissionState, formData: FormData) => Promise<AlumniStorySubmissionState>;
type MemoryPhotoKind = "memory-photo-1" | "memory-photo-2" | "memory-photo-3" | "memory-photo-4" | "memory-photo-5";
type UploadFile = { kind: "photo" | "audio" | "video" | MemoryPhotoKind; file: File; mimeType: string };
const memoryPhotoKinds: MemoryPhotoKind[] = ["memory-photo-1", "memory-photo-2", "memory-photo-3", "memory-photo-4", "memory-photo-5"];
const MAX_MEMORY_PHOTO_SIZE = 15 * 1024 * 1024;

const fieldClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none transition placeholder:text-[var(--muted)]/70 focus:border-[var(--blue)] focus:ring-2 focus:ring-[var(--blue)]/10";

export function AlumniStorySubmissionForm({ action, mediaUploadsReady }: { action: FormAction; mediaUploadsReady: boolean }) {
  const [state, formAction, isPending] = useActionState(action, {});
  const photoInput = useRef<HTMLInputElement>(null);
  const memoryPhotosInput = useRef<HTMLInputElement>(null);
  const messageInput = useRef<HTMLInputElement>(null);
  const journeyInput = useRef<HTMLTextAreaElement>(null);
  const selectedFiles = useRef<UploadFile[]>([]);
  const completedKinds = useRef(new Set<string>());
  const uploadStarted = useRef(false);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "complete" | "error">("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState("");
  const [hasSelectedMedia, setHasSelectedMedia] = useState(false);
  const [hasSelectedMessage, setHasSelectedMessage] = useState(false);
  const [messageFileError, setMessageFileError] = useState("");
  const [memoryPhotoError, setMemoryPhotoError] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);

  const uploadFiles = useCallback(async () => {
    if (!state.submissionId || !state.uploadToken) {
      setUploadStatus("complete");
      return;
    }
    const tasks = selectedFiles.current.filter(({ kind }) => !completedKinds.current.has(kind));
    if (!tasks.length) {
      setUploadStatus("complete");
      return;
    }

    uploadStarted.current = true;
    setUploadStatus("uploading");
    setUploadMessage("Please wait. Your selected photo, video, or audio is uploading securely to LKC Drive.");
    const allBytes = tasks.reduce((sum, item) => sum + item.file.size, 0);
    let completedBytes = 0;

    try {
      for (const { kind, file, mimeType } of tasks) {
        const mediaLabel = kind === "photo" ? "profile photo" : kind.startsWith("memory-photo-") ? "college memory photo" : kind;
        setUploadMessage(`Uploading ${mediaLabel}: ${file.name}. Please wait and keep this page open.`);
        const startResponse = await fetch("/api/story-uploads/initiate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            submissionId: state.submissionId,
            uploadToken: state.uploadToken,
            kind,
            name: file.name,
            mimeType,
            byteSize: file.size,
          }),
        });
        const startPayload = await startResponse.json() as { error?: string; uploadId?: string; chunkSize?: number; nextOffset?: number; complete?: boolean };
        if (startPayload.complete) {
          completedKinds.current.add(kind);
          completedBytes += file.size;
          setUploadProgress(Math.min(100, Math.round((completedBytes / allBytes) * 100)));
          continue;
        }
        if (!startResponse.ok || !startPayload.uploadId || !startPayload.chunkSize) throw new Error(startPayload.error ?? "Could not start the media upload.");

        let offset = startPayload.nextOffset ?? 0;
        while (offset < file.size) {
          const end = Math.min(offset + startPayload.chunkSize, file.size);
          const chunk = file.slice(offset, end);
          const chunkResponse = await fetch("/api/story-uploads/" + encodeURIComponent(startPayload.uploadId), {
            method: "PUT",
            headers: {
              "content-type": mimeType,
              "content-range": "bytes " + offset + "-" + (end - 1) + "/" + file.size,
              "x-upload-token": state.uploadToken,
            },
            body: chunk,
          });
          const chunkPayload = await chunkResponse.json() as { error?: string; complete?: boolean; nextOffset?: number };
          if (!chunkResponse.ok) throw new Error(chunkPayload.error ?? "The media upload was interrupted.");
          if (chunkPayload.complete) {
            offset = file.size;
            completedKinds.current.add(kind);
            completedBytes += file.size;
            setUploadProgress(100);
          } else {
            const nextOffset = chunkPayload.nextOffset;
            if (typeof nextOffset !== "number" || nextOffset <= offset || nextOffset > file.size) throw new Error("The upload server returned an invalid resume position.");
            completedBytes += nextOffset - offset;
            offset = nextOffset;
            setUploadProgress(Math.min(99, Math.round((completedBytes / allBytes) * 100)));
          }
        }
      }
      setUploadProgress(100);
      setUploadStatus("complete");
      setUploadMessage("Your story and media are saved privately for LKC review.");
    } catch (error) {
      uploadStarted.current = false;
      setUploadStatus("error");
      setUploadMessage(error instanceof Error ? error.message : "The media upload failed. Please retry.");
    }
  }, [state.submissionId, state.uploadToken]);

  useEffect(() => {
    if (state.success && !uploadStarted.current && uploadStatus === "idle") void uploadFiles();
  }, [state.success, uploadStatus, uploadFiles]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || isTranscribing || uploadStarted.current) return;
    const form = event.currentTarget;
    const messageFile = messageInput.current?.files?.[0];
    const memoryPhotos = Array.from(memoryPhotosInput.current?.files ?? []);
    const messageKind = messageFile ? getStoryMediaKind(messageFile) : null;
    if (messageFile && !messageKind) {
      setMessageFileError("Choose an M4A, MP3, WAV, OGG, WebM, MP4, or MOV file.");
      return;
    }
    setMessageFileError("");
    if (memoryPhotos.length > 5) {
      setMemoryPhotoError("Choose no more than five college memory photos.");
      return;
    }
    const invalidPhoto = memoryPhotos.find((file) => !getStoryPhotoMimeType(file) || file.size > MAX_MEMORY_PHOTO_SIZE);
    if (invalidPhoto) {
      setMemoryPhotoError("Each memory photo must be JPG, PNG, or WebP and no larger than 15 MB.");
      return;
    }
    setMemoryPhotoError("");
    const formData = new FormData(form);
    selectedFiles.current = [
      ...(photoInput.current?.files?.[0] ? [{ kind: "photo" as const, file: photoInput.current.files[0], mimeType: getStoryPhotoMimeType(photoInput.current.files[0]) }] : []),
      ...memoryPhotos.map((file, index) => ({ kind: memoryPhotoKinds[index]!, file, mimeType: getStoryPhotoMimeType(file) })),
      ...(messageFile && messageKind ? [{ kind: messageKind, file: messageFile, mimeType: messageFile.type || getStoryMediaMimeType(messageFile) }] : []),
    ];
    setHasSelectedMedia(selectedFiles.current.length > 0);
    completedKinds.current.clear();
    uploadStarted.current = false;
    setUploadProgress(0);
    setUploadStatus("idle");
    setUploadMessage("");
    // Keep large media out of the Server Action request. The app proxies
    // bounded resumable chunks to Drive after it creates the draft record.
    formData.delete("photoFile");
    formData.delete("memoryPhotos");
    formData.delete("messageFile");
    startTransition(() => formAction(formData));
  }

  if (state.success) {
    const waitingForMedia = hasSelectedMedia && uploadStatus !== "complete" && uploadStatus !== "error";
    return (
      <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7 sm:p-9" role="status">
        <span className={`inline-flex size-11 items-center justify-center rounded-full text-xl font-bold ${waitingForMedia ? "animate-pulse bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`} aria-hidden="true">{waitingForMedia ? "…" : "✓"}</span>
        <h2 className="mt-5 font-serif text-3xl text-[var(--ink)]">{waitingForMedia ? "Please wait while your media uploads." : uploadStatus === "error" ? "Your story is saved. Media upload needs a retry." : "Your story is with the LKC team."}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-emerald-950">{waitingForMedia ? "Your story draft is saved privately. Keep this page open until every selected photo or recording finishes uploading to LKC Drive." : "Your story stays private in the college review queue. It appears publicly only after an administrator approves the story, confirms publication consent, and publishes it."}</p>
        {uploadStatus === "uploading" || uploadStatus === "error" ? (
          <div className="mt-6 max-w-xl rounded-2xl border border-emerald-200 bg-white p-5">
            <p className={uploadStatus === "error" ? "text-sm leading-6 text-red-800" : "text-sm leading-6 text-emerald-900"} aria-live="polite">{uploadMessage}</p>
            {uploadStatus === "uploading" ? <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: String(uploadProgress) + "%" }} /></div> : null}
            {uploadStatus === "error" ? <button className="mt-4 rounded-full bg-[var(--blue)] px-5 py-2.5 text-sm font-semibold text-white" onClick={() => { uploadStarted.current = false; void uploadFiles(); }} type="button">Retry media upload</button> : null}
          </div>
        ) : uploadStatus === "complete" && hasSelectedMedia ? (
          <p className="mt-5 text-sm font-semibold text-emerald-900">{uploadMessage}</p>
        ) : null}
      </section>
    );
  }

  return (
    <form className="rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_25px_70px_-55px_rgba(7,61,92,0.45)] sm:p-9" onSubmit={handleSubmit}>
      {state.error ? <p className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800" role="alert">{state.error}</p> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">
          Full name <span className="text-[var(--saffron)]">*</span>
          <input autoComplete="name" className={fieldClass} maxLength={200} name="name" placeholder="Your name as an LKC alumnus/a" required />
        </label>
        <label className="block text-sm font-semibold">
          Study period at LKC <span className="text-[var(--saffron)]">*</span>
          <input className={fieldClass} maxLength={80} name="batchLabel" placeholder="Years you studied at LKC, e.g. 1998 to 2001" required />
        </label>
        <label className="block text-sm font-semibold">
          Department
          <input className={fieldClass} maxLength={200} name="department" placeholder="e.g. Computer Science" />
        </label>
        <label className="block text-sm font-semibold">
          Current designation (optional)
          <input className={fieldClass} maxLength={240} name="currentDesignation" placeholder="Your role or professional title" />
        </label>
        <label className="block text-sm font-semibold">
          Organization / workplace
          <input className={fieldClass} maxLength={240} name="organization" placeholder="Where you work (optional)" />
        </label>
        <label className="block text-sm font-semibold sm:col-span-2">
          Current location
          <input className={fieldClass} maxLength={240} name="currentLocation" placeholder="City, country (optional)" />
        </label>
        <label className="block text-sm font-semibold">
          Mobile number (optional)
          <input autoComplete="tel" className={fieldClass} maxLength={40} name="mobileNumber" placeholder="Include country code if possible" type="tel" />
          <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">For the LKC team to contact you; it will not appear on your public profile.</span>
        </label>
        <label className="block text-sm font-semibold">
          Email address (optional)
          <input autoComplete="email" className={fieldClass} maxLength={254} name="contactEmail" placeholder="you@example.com" type="email" />
          <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">For the LKC team to contact you; it will not appear on your public profile.</span>
        </label>
        <label className="block text-sm font-semibold sm:col-span-2">
          Your LKC journey (optional)
          <textarea className={fieldClass + " min-h-48 resize-y leading-7"} maxLength={10000} name="journey" placeholder="What do you remember most about LKC? What has your journey been since graduation?" ref={journeyInput} />
          <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">Optional, up to 10,000 characters. You can include your studies, mentors, memories, career, and what LKC means to you.</span>
        </label>
        {mediaUploadsReady ? (
          <>
            <label className="block text-sm font-semibold sm:col-span-2">
              Profile photo (optional)
              <input accept="image/jpeg,image/png,image/webp" className={fieldClass} name="photoFile" ref={photoInput} type="file" />
              <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">JPG, PNG, or WebP · maximum 15 MB</span>
            </label>
            <label className="block text-sm font-semibold sm:col-span-2">
              College memories (optional, up to 5 photos)
              <input accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" className={fieldClass} multiple name="memoryPhotos" onChange={() => setMemoryPhotoError("")} ref={memoryPhotosInput} type="file" />
              <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">Share photos from your time at LKC. JPG, PNG, or WebP · maximum 15 MB each. They stay private until the college approves and publishes your story.</span>
              {memoryPhotoError ? <span className="mt-2 block text-xs font-semibold text-red-700" role="alert">{memoryPhotoError}</span> : null}
            </label>
            <label className="block text-sm font-semibold sm:col-span-2">
              Voice or video message (optional)
              <input accept="audio/aac,audio/mp4,audio/mpeg,audio/ogg,audio/wav,audio/webm,video/mp4,video/quicktime,video/webm,.aac,.m4a,.mp3,.ogg,.wav,.mp4,.mov,.webm" className={fieldClass} name="messageFile" onChange={(event) => { setHasSelectedMessage(Boolean(event.currentTarget.files?.length)); setMessageFileError(""); }} ref={messageInput} type="file" />
              <span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">Audio: M4A, MP3, WAV, OGG, or WebM · video: MP4, MOV, or WebM · maximum 200 MB</span>
              {messageFileError ? <span className="mt-2 block text-xs font-semibold text-red-700" role="alert">{messageFileError}</span> : null}
            </label>
            {hasSelectedMessage ? (
              <div className="sm:col-span-2">
                <OnDeviceTranscription mediaInputRef={messageInput} onBusyChange={setIsTranscribing} onTranscript={(text) => {
                  const field = journeyInput.current;
                  if (!field) return;
                  field.value = [field.value.trim(), text].filter(Boolean).join("\n\n").slice(0, 10000);
                  field.dispatchEvent(new Event("input", { bubbles: true }));
                }} />
              </div>
            ) : null}
          </>
        ) : (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950 sm:col-span-2">Photo and voice or video uploads will appear here after LKC completes the secure Drive connection. You can submit your written story now.</p>
        )}
      </div>

      <label className="mt-6 flex items-start gap-3 rounded-2xl bg-[var(--blue-wash)] p-4 text-sm leading-6 text-[var(--ink)]">
        <input className="mt-1 size-4 shrink-0 accent-[var(--blue)]" name="submissionConsent" required type="checkbox" value="yes" />
        <span>I confirm these details and media, including my profile photo, college memory photos, and any voice or video recording, are mine to share with Lyallpur Khalsa College for review.</span>
      </label>
      <label className="mt-3 flex items-start gap-3 rounded-2xl bg-[var(--blue-wash)] p-4 text-sm leading-6 text-[var(--ink)]">
        <input className="mt-1 size-4 shrink-0 accent-[var(--blue)]" name="publicationConsent" required type="checkbox" value="yes" />
        <span>I consent to LKC publishing my story, profile photo, college memory photos, and any voice or video recording on the public alumni website after the college reviews and approves them.</span>
      </label>

      <div aria-hidden="true" className="sr-only">
        <label>Leave this field empty<input autoComplete="off" name="website" tabIndex={-1} /></label>
      </div>

      <button className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-[var(--blue)] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[var(--blue-deep)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto" disabled={isPending || isTranscribing || uploadStatus === "uploading"} type="submit">
        {isPending ? "Saving your story…" : isTranscribing ? "Transcription in progress…" : uploadStatus === "uploading" ? "Uploading media… please wait" : "Submit story for review"}
      </button>
      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">Submissions begin as private drafts. {mediaUploadsReady ? "Selected profile and memory photos, plus any voice or video message, upload directly to the restricted LKC Alumni Pending folder." : "Written stories can be submitted while media uploads are being configured."}</p>
    </form>
  );
}
