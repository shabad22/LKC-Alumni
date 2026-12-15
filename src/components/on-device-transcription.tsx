"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

type TranscriptionLanguage = "auto" | "english" | "punjabi";
type TranscriptionStatus = "idle" | "preparing" | "transcribing" | "done" | "error";
type WorkerMessage =
  | { type: "status"; message: string }
  | { type: "progress"; percent: number }
  | { type: "result"; text: string }
  | { type: "error"; message: string };

const TARGET_SAMPLE_RATE = 16_000;
const MAX_TRANSCRIPTION_SECONDS = 10 * 60;

function toMono16Khz(samples: Float32Array[], sampleRate: number) {
  const mono = new Float32Array(samples.reduce((total, chunk) => total + chunk.length, 0));
  let writeIndex = 0;
  for (const chunk of samples) {
    mono.set(chunk, writeIndex);
    writeIndex += chunk.length;
  }
  if (sampleRate === TARGET_SAMPLE_RATE) return mono;

  const ratio = sampleRate / TARGET_SAMPLE_RATE;
  const output = new Float32Array(Math.floor(mono.length / ratio));
  for (let index = 0; index < output.length; index += 1) {
    const sourceIndex = index * ratio;
    const leftIndex = Math.floor(sourceIndex);
    const rightIndex = Math.min(leftIndex + 1, mono.length - 1);
    const fraction = sourceIndex - leftIndex;
    output[index] = mono[leftIndex] * (1 - fraction) + mono[rightIndex] * fraction;
  }
  return output;
}

async function extractMediaAudio(file: File, reportProgress: (percent: number) => void) {
  const isAudio = file.type.toLowerCase().startsWith("audio/") || /\.(aac|m4a|mp3|oga|ogg|wav)$/i.test(file.name);
  const media = document.createElement(isAudio ? "audio" : "video");
  const audioContext = new AudioContext();
  const source = audioContext.createMediaElementSource(media);
  const processor = audioContext.createScriptProcessor(4096, 2, 1);
  const silentOutput = audioContext.createGain();
  const samples: Float32Array[] = [];
  let capturedSampleCount = 0;
  const objectUrl = URL.createObjectURL(file);

  try {
    media.preload = "auto";
    media.volume = 1;
    source.connect(processor);
    processor.connect(silentOutput);
    silentOutput.gain.value = 0;
    silentOutput.connect(audioContext.destination);
    processor.onaudioprocess = (event) => {
      const channelCount = event.inputBuffer.numberOfChannels;
      if (!channelCount) return;
      const left = event.inputBuffer.getChannelData(0);
      const right = channelCount > 1 ? event.inputBuffer.getChannelData(1) : null;
      const mono = new Float32Array(left.length);
      for (let index = 0; index < left.length; index += 1) {
        mono[index] = right ? (left[index] + right[index]) * 0.5 : left[index];
      }
      samples.push(mono);
      capturedSampleCount += mono.length;
      if (media.duration > 0 && Number.isFinite(media.duration)) {
        reportProgress(Math.min(100, Math.round((media.currentTime / media.duration) * 100)));
      }
    };

    const metadataReady = new Promise<void>((resolve, reject) => {
      media.onloadedmetadata = () => resolve();
      media.onerror = () => reject(new Error("This browser could not read the selected media file."));
    });
    const objectUrlReady = new Promise<void>((resolve) => {
      media.oncanplay = () => resolve();
    });
    media.src = objectUrl;
    const playPromise = media.play();
    await audioContext.resume();
    await metadataReady;
    if (media.duration > MAX_TRANSCRIPTION_SECONDS) {
      throw new Error("In-browser transcription currently supports recordings up to 10 minutes. The media file itself can still be uploaded.");
    }
    await objectUrlReady;
    const playbackEnded = new Promise<void>((resolve, reject) => {
      media.onended = () => resolve();
      media.onerror = () => reject(new Error("Playback stopped before the recording could be transcribed."));
    });
    await playPromise;
    await playbackEnded;

    if (!capturedSampleCount) throw new Error("No audio track was found in this file.");
    const waveform = toMono16Khz(samples, audioContext.sampleRate);
    let peak = 0;
    for (const sample of waveform) peak = Math.max(peak, Math.abs(sample));
    if (peak < 0.001) throw new Error("No audible speech was found in this file.");
    return waveform;
  } finally {
    media.pause();
    media.removeAttribute("src");
    media.load();
    source.disconnect();
    processor.disconnect();
    silentOutput.disconnect();
    URL.revokeObjectURL(objectUrl);
    if (audioContext.state !== "closed") await audioContext.close();
  }
}

export function OnDeviceTranscription({
  mediaInputRef,
  onTranscript,
  onBusyChange,
}: {
  mediaInputRef: RefObject<HTMLInputElement | null>;
  onTranscript: (text: string) => void;
  onBusyChange: (isBusy: boolean) => void;
}) {
  const [language, setLanguage] = useState<TranscriptionLanguage>("auto");
  const [status, setStatus] = useState<TranscriptionStatus>("idle");
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => () => workerRef.current?.terminate(), []);

  async function transcribeLocally() {
    const file = mediaInputRef.current?.files?.[0];
    if (!file) {
      setStatus("error");
      setMessage("Choose an audio or video file first.");
      return;
    }

    workerRef.current?.terminate();
    const worker = new Worker(new URL("./whisper-transcription.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = worker;
    onBusyChange(true);
    setStatus("preparing");
    setProgress(0);
    setMessage("Preparing the recording while the speech model loads on this device…");

    try {
      const transcript = await new Promise<string>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
          const result = event.data;
          if (result.type === "status") setMessage(result.message);
          if (result.type === "progress") setProgress(result.percent);
          if (result.type === "result") resolve(result.text);
          if (result.type === "error") reject(new Error(result.message));
        };
        worker.onerror = (event) => {
          const details = event instanceof ErrorEvent
            ? [event.message, event.filename && `File: ${event.filename}`, event.lineno && `Line: ${event.lineno}`].filter(Boolean).join(" · ")
            : "The worker script failed to load.";
          reject(new Error(`The local speech model worker failed. ${details} Check your connection and allow model files from Hugging Face to download.`));
        };
        worker.onmessageerror = () => reject(new Error("The local speech model returned data the browser could not read. Reload the page and try again."));
        worker.postMessage({ type: "load" });
        void extractMediaAudio(file, setProgress).then((audio) => {
          setStatus("transcribing");
          worker.postMessage({ type: "transcribe", audio, language: language === "auto" ? null : language }, [audio.buffer]);
        }).catch(reject);
      });

      if (!transcript) throw new Error("No speech was recognized. You can edit your written journey instead.");
      onTranscript(transcript);
      setStatus("done");
      setMessage("Transcript added to Your LKC journey. Please review and correct it before submitting.");
      setProgress(100);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "On-device transcription could not finish.");
    } finally {
      worker.terminate();
      workerRef.current = null;
      onBusyChange(false);
    }
  }

  const busy = status === "preparing" || status === "transcribing";

  return (
    <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4 sm:col-span-2">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold text-[var(--ink)]">
          Transcription language
          <select className="ml-2 rounded-lg border border-[var(--line)] bg-white px-2 py-2 text-sm text-[var(--ink)]" onChange={(event) => setLanguage(event.target.value as TranscriptionLanguage)} value={language}>
            <option value="auto">Detect automatically</option>
            <option value="english">English</option>
            <option value="punjabi">Punjabi</option>
          </select>
        </label>
        <button className="rounded-full bg-[var(--blue)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--blue-deep)] disabled:cursor-wait disabled:opacity-60" disabled={busy} onClick={() => void transcribeLocally()} type="button">
          {status === "preparing" ? "Preparing audio…" : status === "transcribing" ? "Transcribing on this device…" : status === "done" ? "Transcribe again" : "Transcribe selected media on this device"}
        </button>
      </div>
      {busy ? <div aria-label="Transcription progress" className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--blue-wash)]"><div className="h-full rounded-full bg-[var(--blue)] transition-all" style={{ width: `${Math.max(5, progress)}%` }} /></div> : null}
      <p aria-live="polite" className={`mt-3 text-xs leading-5 ${status === "error" ? "text-amber-900" : "text-[var(--muted)]"}`} role={status === "error" ? "status" : undefined}>
        {message || "Free browser-only transcription. Audio stays on this device; only the speech model is downloaded. Review the transcript before submitting."}
      </p>
    </div>
  );
}
