import { pipeline } from "@huggingface/transformers";

type WorkerRequest =
  | { type: "load" }
  | { type: "transcribe"; audio: Float32Array; language: "english" | "punjabi" | null };
type WorkerResponse =
  | { type: "status"; message: string }
  | { type: "progress"; percent: number }
  | { type: "result"; text: string }
  | { type: "error"; message: string };
type Transcriber = (audio: Float32Array, options: { chunk_length_s: number; stride_length_s: number; task: "transcribe"; language?: string }) => Promise<{ text: string }>;

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
};

let transcriberPromise: Promise<Transcriber> | null = null;

function getTranscriber() {
  if (!transcriberPromise) {
    transcriberPromise = (async () => {
      workerScope.postMessage({ type: "status", message: "Loading the free multilingual speech model on this device…" });
      const model = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
        dtype: "q8",
        progress_callback: (progress) => {
          const details = progress as { status?: string; progress?: number };
          if (details.status === "progress" && typeof details.progress === "number") {
            workerScope.postMessage({ type: "progress", percent: Math.max(0, Math.min(100, Math.round(details.progress))) });
          }
        },
      });
      return model as unknown as Transcriber;
    })();
  }
  return transcriberPromise;
}

workerScope.onmessage = async (event) => {
  try {
    const transcriber = await getTranscriber();
    if (event.data.type === "load") {
      workerScope.postMessage({ type: "status", message: "Speech model is ready on this device." });
      return;
    }

    workerScope.postMessage({ type: "status", message: "Transcribing locally. The audio is not uploaded for transcription…" });
    const output = await transcriber(event.data.audio, {
      chunk_length_s: 30,
      stride_length_s: 5,
      task: "transcribe",
      ...(event.data.language ? { language: event.data.language } : {}),
    });
    workerScope.postMessage({ type: "result", text: output.text.trim() });
  } catch (error) {
    transcriberPromise = null;
    const message = error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error) || String(error);
    workerScope.postMessage({ type: "error", message: message || "The local speech model could not start." });
  }
};
