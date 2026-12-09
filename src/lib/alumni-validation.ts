export const alumniStatuses = ["draft", "published", "archived"] as const;
export const consentStatuses = ["pending", "granted", "declined"] as const;
export type AlumniStatus = (typeof alumniStatuses)[number];
export type ConsentStatus = (typeof consentStatuses)[number];

export function isAlumniStatus(value: string): value is AlumniStatus {
  return alumniStatuses.some((status) => status === value);
}

export function isConsentStatus(value: string): value is ConsentStatus {
  return consentStatuses.some((status) => status === value);
}

export function isGoogleDriveUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const isGoogleDriveHost =
      host === "drive.google.com" ||
      host === "docs.google.com" ||
      host === "drive.usercontent.google.com";

    return url.protocol === "https:" && isGoogleDriveHost;
  } catch {
    return false;
  }
}

export function isAlumniPhotoUrl(value: string) {
  return isGoogleDriveUrl(value) || /^\/alumni-photos\/[a-z0-9][a-z0-9._-]*\.(?:avif|gif|jpe?g|png|webp)$/i.test(value);
}

export function normalizeAlumniIdentity(name: string, batchLabel: string | null | undefined) {
  const normalizedName = name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
  const normalizedBatch = (batchLabel ?? "")
    .normalize("NFKC")
    .replace(/[–—]/g, "-")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();

  return `${normalizedName}::${normalizedBatch}`;
}

export function makeAlumniSlug(name: string, batchLabel: string | null | undefined) {
  const source = [name, batchLabel].filter(Boolean).join(" ");
  const slug = source
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220)
    .replace(/-+$/g, "");

  return slug || "alumnus";
}

export function driveEmbedUrl(value: string) {
  if (!isGoogleDriveUrl(value)) return null;

  try {
    const url = new URL(value);
    const fileId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1];

    if (fileId) {
      return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
    }

    if (url.hostname === "drive.google.com" && url.pathname === "/open") {
      const id = url.searchParams.get("id");
      return id ? `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview` : null;
    }

    return null;
  } catch {
    return null;
  }
}

export function driveImageUrl(value: string) {
  if (value.startsWith("/alumni-photos/")) {
    const filename = value.slice("/alumni-photos/".length);
    return `/api/alumni-photo/${encodeURIComponent(filename)}`;
  }
  if (!isGoogleDriveUrl(value)) return null;

  try {
    const url = new URL(value);
    const fileId =
      url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ??
      url.searchParams.get("id");

    return fileId
      ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w800`
      : null;
  } catch {
    return null;
  }
}
