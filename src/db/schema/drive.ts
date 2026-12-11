import { index, integer, pgTable, text, timestamp, uniqueIndex, varchar, uuid } from "drizzle-orm/pg-core";
import { alumni } from "./alumni";

export const googleDriveIntegration = pgTable("google_drive_integration", {
  id: varchar("id", { length: 40 }).primaryKey(),
  accountEmail: varchar("account_email", { length: 254 }).notNull(),
  encryptedRefreshToken: text("encrypted_refresh_token").notNull(),
  connectedAt: timestamp("connected_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const googleDriveUpload = pgTable(
  "google_drive_upload",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    alumniId: uuid("alumni_id").notNull().references(() => alumni.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull(),
    fileName: varchar("file_name", { length: 255 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    byteSize: integer("byte_size").notNull(),
    encryptedSessionUri: text("encrypted_session_uri").notNull(),
    status: varchar("status", { length: 16 }).default("uploading").notNull(),
    driveFileId: text("drive_file_id"),
    webViewUrl: text("web_view_url"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("google_drive_upload_alumni_kind_unique").on(table.alumniId, table.kind),
    index("google_drive_upload_expiry_idx").on(table.expiresAt),
  ],
);
