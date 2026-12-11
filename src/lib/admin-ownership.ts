import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema/auth";

export async function isPrimaryAdminAccount(adminId: string) {
  const [account] = await db
    .select({ isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, adminId))
    .limit(1);
  return Boolean(account?.isPrimaryAdmin);
}
