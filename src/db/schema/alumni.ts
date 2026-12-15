import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const recordStatus = pgEnum("record_status", [
  "draft",
  "published",
  "archived",
]);

export const consentStatus = pgEnum("consent_status", [
  "pending",
  "granted",
  "declined",
]);

export const mediaType = pgEnum("media_type", ["video", "audio", "link", "photo"]);

export const alumni = pgTable(
  "alumni",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceRowNumber: integer("source_row_number"),
    name: varchar("name", { length: 200 }).notNull(),
    slug: varchar("slug", { length: 240 }).notNull(),
    photoUrl: text("photo_url"),
    photoDriveFileId: text("photo_drive_file_id"),
    submissionTokenHash: text("submission_token_hash"),
    submissionTokenExpiresAt: timestamp("submission_token_expires_at", { withTimezone: true }),
    department: varchar("department", { length: 200 }),
    batchLabel: varchar("batch_label", { length: 80 }),
    currentDesignation: varchar("current_designation", { length: 240 }),
    organization: varchar("organization", { length: 240 }),
    currentLocation: varchar("current_location", { length: 240 }),
    mobileNumber: varchar("mobile_number", { length: 40 }),
    contactEmail: varchar("contact_email", { length: 254 }),
    journey: text("journey"),
    sourceLabel: varchar("source_label", { length: 200 }),
    sourceUrl: text("source_url"),
    status: recordStatus("status").default("draft").notNull(),
    consentStatus: consentStatus("consent_status").default("pending").notNull(),
    publicationConsentGiven: boolean("publication_consent_given").default(false).notNull(),
    featured: boolean("featured").default(false).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("alumni_slug_unique").on(table.slug),
    index("alumni_status_name_idx").on(table.status, table.name),
    index("alumni_department_batch_idx").on(table.department, table.batchLabel),
  ],
);

export const alumniMedia = pgTable(
  "alumni_media",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    alumniId: uuid("alumni_id")
      .notNull()
      .references(() => alumni.id, { onDelete: "cascade" }),
    mediaType: mediaType("media_type").notNull(),
    title: varchar("title", { length: 200 }),
    caption: text("caption"),
    mediaUrl: text("media_url").notNull(),
    googleDriveFileId: text("google_drive_file_id"),
    thumbnailUrl: text("thumbnail_url"),
    displayOrder: integer("display_order").default(0).notNull(),
    status: recordStatus("status").default("draft").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("alumni_media_alumni_status_idx").on(table.alumniId, table.status),
    index("alumni_media_display_order_idx").on(table.alumniId, table.displayOrder),
  ],
);
