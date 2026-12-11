import "server-only";

import { desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { alumni } from "@/db/schema/alumni";
import { user } from "@/db/schema/auth";
import { requireAdmin } from "@/lib/require-admin";

export type ImportedAlumniRecord = {
  id: string;
  name: string;
  batchLabel: string | null;
  department: string | null;
  currentDesignation: string | null;
  sourceRowNumber: number | null;
};

export async function getImportedAlumniForCleanup() {
  const admin = await requireAdmin();
  if (!(await isPrimaryAdminAccount(admin.id))) return null;

  return db
    .select({
      id: alumni.id,
      name: alumni.name,
      batchLabel: alumni.batchLabel,
      department: alumni.department,
      currentDesignation: alumni.currentDesignation,
      sourceRowNumber: alumni.sourceRowNumber,
    })
    .from(alumni)
    .where(isNotNull(alumni.sourceRowNumber))
    .orderBy(desc(alumni.createdAt), desc(alumni.name));
}

export async function isPrimaryAdminAccount(adminId: string) {
  const [account] = await db
    .select({ isPrimaryAdmin: user.isPrimaryAdmin })
    .from(user)
    .where(eq(user.id, adminId))
    .limit(1);
  return Boolean(account?.isPrimaryAdmin);
}
