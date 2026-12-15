const MIME_BY_EXTENSION: Record<string, string> = {
  aac: "audio/aac",
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  mov: "video/quicktime",
  oga: "audio/ogg",
  ogg: "audio/ogg",
  wav: "audio/wav",
  webm: "video/webm",
};

const PHOTO_MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const AUDIO_TYPES = new Set(["audio/aac", "audio/mp4", "audio/m4a", "audio/mpeg", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm"]);
const VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);

export type StoryMediaKind = "audio" | "video";

export function getStoryPhotoMimeType(file: Pick<File, "name" | "type">) {
  const mimeType = file.type.trim().toLowerCase();
  if (["image/jpeg", "image/png", "image/webp"].includes(mimeType)) return mimeType;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return PHOTO_MIME_BY_EXTENSION[extension] ?? "";
}

export function getStoryMediaMimeType(file: Pick<File, "name" | "type">) {
  const mimeType = file.type.trim().toLowerCase();
  if (AUDIO_TYPES.has(mimeType) || VIDEO_TYPES.has(mimeType)) return mimeType;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[extension] ?? "";
}

export function getStoryMediaKind(file: Pick<File, "name" | "type">): StoryMediaKind | null {
  const mimeType = getStoryMediaMimeType(file);
  if (AUDIO_TYPES.has(mimeType)) return "audio";
  if (VIDEO_TYPES.has(mimeType)) return "video";
  return null;
}
