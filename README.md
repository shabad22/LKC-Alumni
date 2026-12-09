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
   - `ADMIN_EMAILS`: comma-separated email addresses allowed to administer the site.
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

5. Open [http://localhost:3000](http://localhost:3000). Administrator account creation is closed after the initial administrator has been created. Sign in at `/sign-in` using the existing account whose email is in `ADMIN_EMAILS`. Admin pages require a valid Better Auth session and an email that remains on the allowlist.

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

## Phase-by-phase documentation

See [Documentation/PHASE-01-02-IMPLEMENTATION-LOG.md](Documentation/PHASE-01-02-IMPLEMENTATION-LOG.md) for the Punjabi/English phase log and owner verification steps. Green markers indicate completed work; orange markers indicate checks for the project owner.

See [Documentation/PHASE-05-ALUMNI-SPOTLIGHT.md](Documentation/PHASE-05-ALUMNI-SPOTLIGHT.md) for the sourced-profile import, video feature, and owner review checklist.

See [Documentation/PHASE-06-PRODUCTION-READINESS.md](Documentation/PHASE-06-PRODUCTION-READINESS.md) for the full-site review, privacy fixes, production check results, and Vercel owner checklist.

## Curated alumni profiles

Phase 5 added source references to alumni profiles and imported a reviewed set of profiles as unpublished drafts. The records and their source links are in [Documentation/ALUMNI-MEET-FEATURED-IMPORT.csv](Documentation/ALUMNI-MEET-FEATURED-IMPORT.csv). To repeat the idempotent import after configuring `DATABASE_URL`, run `npm run alumni:import:meet`. Imported profiles remain drafts with consent pending; review every field and obtain/confirm consent before publishing.
