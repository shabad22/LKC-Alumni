# LKC Alumni

The Lyallpur Khalsa College alumni website, built with Next.js App Router, Better Auth, Neon Postgres, and Drizzle ORM.

## Requirements

- Node.js 20.9 or later
- npm
- A Neon Postgres project

## Local setup

1. Install packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set the values:

   - `DATABASE_URL`: Neon pooled connection string for the application.
   - `DATABASE_URL_UNPOOLED`: Neon direct connection string for Drizzle migrations.
   - `BETTER_AUTH_SECRET`: a private, random secret of at least 32 characters.
   - `BETTER_AUTH_URL`: `http://localhost:3000` for local development.
   - `PRIMARY_ADMIN_EMAIL`: the permanent, non-deletable owner admin email (set to `edata@lkc.ac.in` for LKC).
   - `ADMIN_EMAILS`: comma-separated approved admin emails; keep the primary owner address included.
   - `ADMIN_SETUP_CODE`: a private bootstrap code for the first administrator account.

   Keep `.env.local` private. It is ignored by Git. Generate private values with:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

3. Generate a migration after changing a Drizzle schema, then apply pending migrations to the Neon branch:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

   Migrations use `DATABASE_URL_UNPOOLED`; the app uses the pooled `DATABASE_URL`.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000). Public administrator sign-up is closed. Sign in with an existing administrator, then use **Admin accounts** in the admin panel to create additional administrators. Admin pages require a valid Better Auth session and either an admin role in the database or an email in `ADMIN_EMAILS`.

## Phase 1 foundation

- Public landing page and visual system.
- Better Auth email/password sign-in with server-side admin email allowlisting and a temporary bootstrap code for account creation.
- Protected `/admin` shell and overview page.
- Drizzle schema for Better Auth accounts/sessions, alumni, and alumni media.
- Initial SQL migration in `src/db/migrations`.
- `.env.example` for local and deployment configuration.

## Phase 2 admin features

- Search and filter alumni by name, department, batch, designation, and location.
- Create, edit, preview, publish, archive, and delete profiles. Publishing requires consent to be marked as granted.
- Add Google Drive photo, video, and voice/audio links. Media stays in Drive; the website stores the links.
- Preview Drive media where the link format supports embedding, with a fallback to open it in Drive.
- Import the alumni spreadsheet as a CSV. The import preview validates rows and links, highlights duplicates and missing details, and supports skipping, updating, or importing duplicates separately. Imported profiles start as drafts.
- Download the sample CSV template from **Admin → Import CSV**, fill it with alumni records, remove the example row, and upload it for preview.

## Administrator account management

- Public sign-up remains disabled.
- An authenticated administrator can create additional administrator accounts at `/admin/users`.
- New accounts receive the `admin` role in Better Auth and must use a 12-character minimum initial password.
- The account matching `PRIMARY_ADMIN_EMAIL` is promoted and marked as the protected owner on its first authenticated admin request.
- `PRIMARY_ADMIN_EMAIL` is permanently marked as the protected owner admin on its first admin request. The owner can create/delete other admins and update their email addresses from **Admin accounts**. The protected account can be moved to the configured owner email without replacing its password.

## Public alumni story submissions

- Alumni can submit their name, department, passing batch, current designation, workplace/location, and LKC journey at `/share-story`.
- The public form optionally accepts a profile photo and one video message. Media uploads use resumable, 4 MiB server-proxied chunks and land in the restricted `LKC Alumni Pending` Drive folder.
- Every submission is saved as a private `draft` with consent `pending`; no public submission can choose its publication or consent status.
- Admins review submissions under **Admin → Alumni records → Drafts**. To publish, edit the record, confirm consent as **Granted**, select **Published**, and save. Uploaded Drive media moves to the configured public photos/videos folder on publish and back to Pending when archived or unpublished.
- The protected owner connects Google Drive under **Admin → Media storage**. Configure the OAuth client, encryption key, and the three folder IDs in the server environment first. See [Documentation/PHASE-12-DRIVE-MEDIA-WORKFLOW.md](Documentation/PHASE-12-DRIVE-MEDIA-WORKFLOW.md).
- Official Drive folder IDs are available as server-side defaults; only the Google OAuth client ID, client secret, and the same token-encryption key used for the existing Neon connection must be added to Vercel. See [Documentation/PHASE-13-PRODUCTION-MEDIA-AND-ADMIN-UX.md](Documentation/PHASE-13-PRODUCTION-MEDIA-AND-ADMIN-UX.md).
- The protected owner can reset passwords for secondary admins from **Admin → Admin accounts**. Resets sign out the target admin's active sessions.

## Phase-by-phase documentation

See [Documentation/PHASE-01-02-IMPLEMENTATION-LOG.md](Documentation/PHASE-01-02-IMPLEMENTATION-LOG.md) for the Punjabi/English phase log and owner verification steps. Green markers indicate completed work; orange markers indicate checks for the project owner.

See [Documentation/PHASE-05-ALUMNI-SPOTLIGHT.md](Documentation/PHASE-05-ALUMNI-SPOTLIGHT.md) for the sourced-profile import, video feature, and owner review checklist.

See [Documentation/PHASE-06-PRODUCTION-READINESS.md](Documentation/PHASE-06-PRODUCTION-READINESS.md) for the full-site review, privacy fixes, production check results, and Vercel owner checklist.

See [Documentation/PHASE-07-ADMIN-MANAGEMENT.md](Documentation/PHASE-07-ADMIN-MANAGEMENT.md) for the additional-admin workflow and owner verification steps.

See [Documentation/PHASE-08-CSV-IMPORT-TEMPLATE.md](Documentation/PHASE-08-CSV-IMPORT-TEMPLATE.md) for the downloadable import template and owner checks.

See [Documentation/PHASE-09-ADMIN-ACCOUNT-REMOVAL.md](Documentation/PHASE-09-ADMIN-ACCOUNT-REMOVAL.md) for primary-admin protection and secondary-admin removal checks.

See [Documentation/PHASE-10-PUBLIC-STORY-SUBMISSIONS.md](Documentation/PHASE-10-PUBLIC-STORY-SUBMISSIONS.md) for the alumni submission and moderation workflow.

See [Documentation/PHASE-11-OFFICIAL-OWNER-ADMIN.md](Documentation/PHASE-11-OFFICIAL-OWNER-ADMIN.md) for the permanent `edata@lkc.ac.in` owner account, admin email updates, and verification steps.

See [Documentation/PHASE-13-PRODUCTION-MEDIA-AND-ADMIN-UX.md](Documentation/PHASE-13-PRODUCTION-MEDIA-AND-ADMIN-UX.md) for production Drive environment setup, secondary admin password resets, responsive admin navigation, and owner verification steps.

## Curated alumni profiles

Phase 5 added source references to alumni profiles and imported a reviewed set of profiles as unpublished drafts. The records and their source links are in [Documentation/ALUMNI-MEET-FEATURED-IMPORT.csv](Documentation/ALUMNI-MEET-FEATURED-IMPORT.csv). To repeat the idempotent import after configuring `DATABASE_URL`, run `npm run alumni:import:meet`. Imported profiles remain drafts with consent pending; review every field and obtain/confirm consent before publishing.
