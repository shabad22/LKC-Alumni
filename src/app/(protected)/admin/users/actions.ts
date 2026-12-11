"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { auth } from "@/lib/auth";
import { isPrimaryAdminEmail } from "@/lib/admin-access";
import { requirePrimaryAdmin } from "@/lib/require-admin";

export type AdminAccountState = { error?: string; message?: string };

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createAdminAccount(
  _previousState: AdminAccountState,
  formData: FormData,
): Promise<AdminAccountState> {
  await requirePrimaryAdmin();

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

export async function deleteAdminAccount(
  _previousState: AdminAccountState,
  formData: FormData,
): Promise<AdminAccountState> {
  const currentAdmin = await requirePrimaryAdmin();
  const userIdValue = formData.get("userId");
  const userId = typeof userIdValue === "string" ? userIdValue.trim() : "";

  if (!userId || userId.length > 200) return { error: "Select a valid administrator account." };
  if (userId === currentAdmin.id) return { error: "You cannot delete the account you are currently using." };

  const [target] = await db
    .select({ id: user.id, email: user.email, role: user.role, isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const [primaryAccount] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.isPrimaryAdmin, true))
    .limit(1);

  if (!target || !target.role.split(",").includes("admin")) {
    return { error: "That administrator account was not found." };
  }
  if (target.isPrimaryAdmin || (!primaryAccount && isPrimaryAdminEmail(target.email))) {
    return { error: "The primary administrator account is protected and cannot be deleted." };
  }

  try {
    await auth.api.removeUser({
      headers: await headers(),
      body: { userId: target.id },
    });
  } catch (error) {
    console.error("Admin account deletion failed:", error instanceof Error ? error.message : error);
    return { error: "Could not delete this administrator. Refresh the page and try again." };
  }

  revalidatePath("/admin/users");
  return { message: `Administrator account ${target.email} was deleted.` };
}

export async function updateAdminEmail(
  _previousState: AdminAccountState,
  formData: FormData,
): Promise<AdminAccountState> {
  const currentAdmin = await requirePrimaryAdmin();
  const userId = readText(formData, "userId");
  const email = readText(formData, "email").toLowerCase();

  if (!userId || userId.length > 200) return { error: "Select a valid administrator account." };
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (userId === currentAdmin.id && !isPrimaryAdminEmail(email)) {
    return { error: "The primary administrator email must remain the configured official owner email." };
  }

  const [target] = await db
    .select({ id: user.id, email: user.email, role: user.role, isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!target || !target.role.split(",").includes("admin")) return { error: "That administrator account was not found." };
  if (target.isPrimaryAdmin && !isPrimaryAdminEmail(email)) {
    return { error: "The protected primary administrator must use the configured official owner email." };
  }
  if (target.email.toLowerCase() === email) return { message: "That administrator already uses this email address." };

  try {
    await auth.api.adminUpdateUser({
      headers: await headers(),
      body: { userId: target.id, data: { email, emailVerified: true } },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update the administrator email.";
    if (/already exists|unique|duplicate/i.test(message)) return { error: "An account with this email already exists." };
    console.error("Admin email update failed:", message);
    return { error: "Could not update the administrator email. Check the address and try again." };
  }

  revalidatePath("/admin/users");
  return { message: `Administrator email updated to ${email}. The account keeps its existing password.` };
}

export async function resetAdminPassword(
  _previousState: AdminAccountState,
  formData: FormData,
): Promise<AdminAccountState> {
  await requirePrimaryAdmin();

  const userId = readText(formData, "userId");
  const password = readText(formData, "password");
  const passwordConfirmation = readText(formData, "passwordConfirmation");

  if (!userId || userId.length > 200) return { error: "Select a valid administrator account." };
  if (password.length < 12 || password.length > 128) {
    return { error: "Use a password between 12 and 128 characters." };
  }
  if (password !== passwordConfirmation) return { error: "The passwords do not match." };

  const [target] = await db
    .select({ id: user.id, email: user.email, role: user.role, isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!target || !target.role.split(",").includes("admin")) {
    return { error: "That administrator account was not found." };
  }
  if (target.isPrimaryAdmin || isPrimaryAdminEmail(target.email)) {
    return { error: "The protected owner password cannot be changed from this page." };
  }

  const requestHeaders = await headers();
  try {
    await auth.api.setUserPassword({
      headers: requestHeaders,
      body: { userId: target.id, newPassword: password },
    });
  } catch (error) {
    console.error("Admin password reset failed:", error instanceof Error ? error.message : error);
    return { error: "Could not update this administrator's password. Refresh the page and try again." };
  }

  try {
    await auth.api.revokeUserSessions({
      headers: requestHeaders,
      body: { userId: target.id },
    });
  } catch (error) {
    console.error("Admin session revocation failed after password reset:", error instanceof Error ? error.message : error);
    revalidatePath("/admin/users");
    return { message: `Password updated for ${target.email}, but existing sessions could not be revoked. Ask this administrator to sign out.` };
  }

  revalidatePath("/admin/users");
  return { message: `Password updated for ${target.email}; existing sessions were signed out. Share the new password securely.` };
}
