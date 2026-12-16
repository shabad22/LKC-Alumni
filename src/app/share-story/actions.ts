"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, hasDatabaseUrl } from "@/db";
import { alumni } from "@/db/schema";
import { makeAlumniSlug } from "@/lib/alumni-validation";
import { createUploadToken, hashUploadToken } from "@/lib/google-drive";

export type AlumniStorySubmissionState = { error?: string; success?: boolean; submissionId?: string; uploadToken?: string };

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function getAvailableSlug(name: string, batchLabel: string) {
  const base = makeAlumniSlug(name, batchLabel);
  let slug = base;
  let suffix = 2;

  while (true) {
    const [existing] = await db.select({ id: alumni.id }).from(alumni).where(eq(alumni.slug, slug)).limit(1);
    if (!existing) return slug;
    slug = `${base}-${suffix++}`;
  }
}

export async function submitAlumniStory(
  _previousState: AlumniStorySubmissionState,
  formData: FormData,
): Promise<AlumniStorySubmissionState> {
  if (readText(formData, "website")) {
    // Silently discard simple bot submissions while returning the ordinary receipt.
    return { success: true };
  }

  if (!hasDatabaseUrl()) return { error: "Story submissions are temporarily unavailable. Please try again later." };

  const name = readText(formData, "name");
  const department = readText(formData, "department");
  const batchLabel = readText(formData, "batchLabel");
  const currentDesignation = readText(formData, "currentDesignation");
  const organization = readText(formData, "organization");
  const currentLocation = readText(formData, "currentLocation");
  const mobileNumber = readText(formData, "mobileNumber");
  const contactEmail = readText(formData, "contactEmail").toLowerCase();
  const journey = readText(formData, "journey");

  if (!name || name.length > 200) return { error: "Enter your name (up to 200 characters)." };
  if (!batchLabel || batchLabel.length > 80) return { error: "Enter your passing batch or year (up to 80 characters)." };
  if (currentDesignation.length > 240) return { error: "Current designation must be up to 240 characters." };
  if (journey.length > 10000) return { error: "Your journey must be up to 10,000 characters." };
  if (department.length > 200 || organization.length > 240 || currentLocation.length > 240 || mobileNumber.length > 40 || contactEmail.length > 254) {
    return { error: "One or more optional fields are longer than allowed." };
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    return { error: "Enter a valid email address or leave the field blank." };
  }
  if (formData.get("submissionConsent") !== "yes") {
    return { error: "Please confirm that you understand the review and publication process." };
  }
  if (formData.get("publicationConsent") !== "yes") {
    return { error: "Please confirm whether you consent to public website publication after LKC approval." };
  }

  try {
    const slug = await getAvailableSlug(name, batchLabel);
    const uploadToken = createUploadToken();
    const [created] = await db.insert(alumni).values({
      name,
      slug,
      department: department || null,
      batchLabel,
      currentDesignation: currentDesignation || null,
      organization: organization || null,
      currentLocation: currentLocation || null,
      mobileNumber: mobileNumber || null,
      contactEmail: contactEmail || null,
      journey: journey || null,
      sourceLabel: "Public alumni submission",
      status: "draft",
      consentStatus: "pending",
      publicationConsentGiven: true,
      featured: false,
      publishedAt: null,
      submissionTokenHash: hashUploadToken(uploadToken),
      submissionTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    }).returning({ id: alumni.id });

    revalidatePath("/admin");
    revalidatePath("/admin/alumni");
    return { success: true, submissionId: created.id, uploadToken };
  } catch (error) {
    console.error("Public alumni story submission failed:", error instanceof Error ? error.message : error);
    return { error: "We could not save your story right now. Please try again." };
  }
}
