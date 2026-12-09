"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/require-admin";

export type AdminAccountState = { error?: string; message?: string };

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createAdminAccount(
  _previousState: AdminAccountState,
  formData: FormData,
): Promise<AdminAccountState> {
  await requireAdmin();

  const name = readText(formData, "name");
  const email = readText(formData, "email").toLowerCase();
  const password = readText(formData, "password");
  const passwordConfirmation = readText(formData, "passwordConfirmation");

  if (!name || name.length > 120) return { error: "Enter a name of up to 120 characters." };
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 12 || password.length > 128) {
    return { error: "Use a password between 12 and 128 characters." };
  }
  if (password !== passwordConfirmation) return { error: "The passwords do not match." };

  try {
    await auth.api.createUser({
      headers: await headers(),
      body: { name, email, password, role: "admin" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create the administrator account.";
    if (/already exists|unique|duplicate/i.test(message)) {
      return { error: "An account with this email already exists." };
    }
    console.error("Admin account creation failed:", message);
    return { error: "Could not create the administrator account. Check the account details and try again." };
  }

  revalidatePath("/admin/users");
  return { message: `Administrator account created for ${email}. Share the initial password securely.` };
}
