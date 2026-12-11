CREATE TABLE "google_drive_integration" (
	"id" varchar(40) PRIMARY KEY NOT NULL,
	"account_email" varchar(254) NOT NULL,
	"encrypted_refresh_token" text NOT NULL,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "google_drive_upload" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"alumni_id" uuid NOT NULL,
	"kind" varchar(16) NOT NULL,
	"file_name" varchar(255) NOT NULL,
	"mime_type" varchar(120) NOT NULL,
	"byte_size" integer NOT NULL,
	"encrypted_session_uri" text NOT NULL,
	"status" varchar(16) DEFAULT 'uploading' NOT NULL,
	"drive_file_id" text,
	"web_view_url" text,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "alumni" ADD COLUMN "photo_drive_file_id" text;--> statement-breakpoint
ALTER TABLE "alumni" ADD COLUMN "submission_token_hash" text;--> statement-breakpoint
ALTER TABLE "alumni" ADD COLUMN "submission_token_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "alumni_media" ADD COLUMN "google_drive_file_id" text;--> statement-breakpoint
ALTER TABLE "google_drive_upload" ADD CONSTRAINT "google_drive_upload_alumni_id_alumni_id_fk" FOREIGN KEY ("alumni_id") REFERENCES "public"."alumni"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "google_drive_upload_alumni_kind_unique" ON "google_drive_upload" USING btree ("alumni_id","kind");--> statement-breakpoint
CREATE INDEX "google_drive_upload_expiry_idx" ON "google_drive_upload" USING btree ("expires_at");