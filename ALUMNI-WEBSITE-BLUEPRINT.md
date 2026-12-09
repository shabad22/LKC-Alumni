# LKC Alumni Website — Product Blueprint

## 1. Purpose

Create a simple website for Lyallpur Khalsa College alumni. The site will maintain an organized, searchable alumni directory and share alumni videos, voice messages, and written stories with the college community.

Photos and videos will remain in Google Drive. The website will store their links and display approved media through an embed or an external link.

## 2. Scope for the first release

### Public website

- **Home:** Introduce the alumni community, feature selected stories, and provide clear links to the directory.
- **Alumni directory:** Search and filter by name, department, passing year or batch, current designation, and location.
- **Alumni profile:** Show the alumnus's name, photo, department, batch, current designation and workplace, current location, personal journey, and approved media.
- **Stories:** Present approved video, audio, and written stories submitted by alumni.
- **About and contact:** Explain the alumni initiative and provide a way to request a profile update or submit a story.

### Admin panel

- Secure sign-in and a dashboard listing alumni records.
- Create, edit, preview, publish, unpublish, and archive records.
- Manage the alumnus's name, photo URL, department, passing year or batch, current designation, workplace or organization, current city/country, journey, video/audio URLs, and internal notes.
- Add media type, title, caption, display order, and publication status to each media item.
- Search and filter records, and identify missing or invalid links.
- Confirm before deleting. Prefer archiving so records are not lost accidentally.

## 3. Suggested navigation

Public navigation: `Home | Alumni | Stories | About | Contact`

Protected admin routes:

- `/admin`
- `/admin/alumni`
- `/admin/alumni/new`
- `/admin/alumni/[id]`

Public routes:

- `/`
- `/alumni`
- `/alumni/[slug]`
- `/stories`

## 4. Main user journeys

### Visitor

1. Opens the home page and sees a featured alumni story.
2. Searches the directory by batch, department, or location.
3. Opens a profile to read the alumnus's journey and view or play available media.

### Admin

1. Signs in.
2. Creates an alumni record and adds Google Drive photo and media URLs.
3. Checks the links and previews the public profile.
4. Records the alumnus's consent and publishes the approved content.
5. Updates, unpublishes, or archives the record when needed.

## 5. Proposed data model

### `alumni`

- `id` — UUID primary key
- `name` — required
- `slug` — unique value used in the public profile URL
- `photo_url` — optional Google Drive image URL
- `department` — department attended
- `passing_year` — year of graduation; use a separate `batch_label` if needed
- `current_designation` — current role or title
- `organization` — current employer or organization, optional
- `current_location` — city/country or location provided by the alumnus
- `journey` — personal story or introduction, optional
- `status` — `draft | published | archived`
- `featured` — boolean for home page selection
- `consent_status` — `pending | granted | declined`; record consent before public listing
- `created_at`, `updated_at`, `published_at`

### `alumni_media`

- `id`, `alumni_id` — media record and its associated alumnus
- `media_type` — `video | audio | link`
- `title`, `caption` — optional display text
- `media_url` — Google Drive share or embed URL
- `thumbnail_url` — optional preview image URL
- `display_order` — ordering on the profile
- `status` — `draft | published | archived`
- `created_at`, `updated_at`

If alumni can belong to multiple departments or batches, separate `departments` and `batches` tables can be added later. Simple fields are sufficient for the first release.

## 6. Google Drive media behavior

- The website will not upload or host media files. It will store URLs and metadata in the database.
- Drive sharing permissions must allow the intended visitors to view the file. A restricted link will not play for public visitors.
- Drive links come in different formats. The admin interface should preview pasted links and normalize them to an embed URL when supported.
- Show an “Open in Google Drive” fallback for media that cannot be embedded.
- Show branded initials or a placeholder when an alumnus has no photo.
- Remind admins to check Drive permissions before publishing.

## 7. Technical outline — selected stack

- **Application:** Next.js App Router with TypeScript.
- **Authentication:** Better Auth for admin sign-in and session management. Admin authorization must be enforced on the server for every protected page and write operation. The first release is an admin-managed directory; alumni do not need accounts unless that requirement changes.
- **Database:** Neon Postgres for alumni, media, and authentication data.
- **ORM and schema:** Drizzle ORM with the Drizzle schema and migration files committed to the project. Use Better Auth's Drizzle integration for its required tables, and keep those table definitions and migrations under the same version-controlled Drizzle workflow.
- **Styling:** Tailwind CSS or a suitable component system, with responsive and accessible layouts.
- **Server-side validation:** Validate required fields, URL formats, unique slugs, authorization, and status changes. Keep secrets and database credentials on the server.
- **Search and filters:** Start with database queries for name, department, batch, and location.
- **Connections:** Use Neon connection guidance for the selected deployment runtime; keep application and migration connection settings separate where appropriate. Store connection strings in environment variables and never commit secrets.
- **Deployment:** Host the Next.js application and connect it to the selected Neon project. Deployment provider and environment setup can be chosen during implementation.

## 8. Design direction

- Use a warm, trustworthy, celebratory visual style that reflects the college's identity.
- Keep alumni photos, names, batches, and stories at the center of the experience.
- Use consistent cards that make key information easy to scan.
- Design mobile-first, with readable typography, sufficient contrast, keyboard navigation, and descriptive image alt text.
- Keep directory filters simple. Place less frequently needed details on the profile page.
- Feature a small number of stories on the home page and use clear calls to action such as “Explore Alumni” and “Share Your Story.”

## 9. Privacy and publishing rules

- Record an alumnus's permission before publishing their profile or media.
- Show only necessary information publicly. Do not display personal phone numbers, email addresses, or other private details without explicit permission.
- Draft and archived records must not appear in public pages or public queries.
- Protect admin routes and write operations with authorization. Validate form input and URLs.
- Provide an admin path to update, unpublish, or archive a record if an alumnus requests a change or removal.

## 10. Implementation phases

### Phase 1 — Foundation

Set up the Next.js App Router project with TypeScript, Better Auth admin sign-in, Neon Postgres connection, Drizzle schemas and migrations, the initial alumni/media/auth tables, visual system, and protected admin shell.

### Phase 2 — Admin records

Build alumni record management, media link fields, draft/publish/archive controls, validation, and profile preview.

### Phase 3 — Public experience

Build the home page, alumni directory, filters, profile pages, story/media pages, and responsive states.

### Phase 4 — Content readiness

Handle Drive link and embed formats, consent and publishing workflow, empty and error states, approved initial records, and search metadata.

### Phase 5 — Launch readiness

Review accessibility and mobile layouts, configure backups and admin credentials, prepare deployment, and connect the domain.

## 11. Initial assumptions

- “Batch” will initially be stored as a passing year. A year range or custom label can be supported if needed.
- An alumnus can have multiple media links.
- Records remain private until an admin publishes them.
- The admin or content team will manage Google Drive sharing permissions; the website will not host files.
- A public submission form is optional for the first release. An admin can enter the initial records manually.

## 12. Decisions to make before implementation

1. Should alumni profiles and media be public, or should any content require sign-in?
2. Will there be one admin or multiple admins?
3. Is a batch a single passing year, or can it be a range/label such as `1998–2001`?
4. Should alumni submit their own information through a public form, or will admins create every record?
5. Which college logo, colors, and official name spelling should the site use?

Once these choices are settled, the next step is to create the project foundation and database schema.

## 13. Alumni spreadsheet and import plan

The initial source file is a CSV exported from the alumni spreadsheet. Its columns are:

`S No. | Name | Batch Year | Department | Location | Designation | Video Link | Photo Link`

### Column mapping

| Spreadsheet column | Website field | Import notes |
|---|---|---|
| `S No.` | `source_row_number` (optional internal field) | Keep as a reference for reconciliation; do not use as the database ID or public URL. |
| `Name` | `name` | Required for a usable profile. |
| `Batch Year` | `batch_label` | Preserve as text, since values can be a single year or a range such as `1999-2002`. |
| `Department` | `department` | Blank values remain empty and are flagged for later completion. |
| `Location` | `current_location` | Treat as a free-text value; it may be a city/country or just a country. |
| `Designation` | `current_designation` | Preserve the supplied text. Some entries may combine role and organization; split only when an admin can do so accurately. |
| `Video Link` | `alumni_media.media_url` with `media_type = video` | Create a media item only when a URL is present. |
| `Photo Link` | `photo_url` | Keep the Drive URL; do not download the photo into the website. |

### Import behavior

- Provide an admin-only CSV import screen with a preview before saving records.
- Show the detected columns, row count, validation issues, and a sample of the mapped values before import.
- Import rows with a name even if optional details are missing. Save them as drafts so the admin can complete and review them before publication.
- Skip or flag rows without a name; never invent missing values.
- Preserve batch labels as text, including ranges and different dash characters. Do not coerce them to numbers.
- Validate URL syntax for photo and video links. A syntactically valid Drive URL still needs a sharing-permission check.
- Use `S No.` only to help reconcile imported rows. For repeat imports, provide a preview of possible duplicates (for example, matching name plus batch) and let the admin choose whether to update, skip, or create a separate record.
- Report imported, skipped, and flagged rows, with row-level reasons that can be corrected in the spreadsheet and re-imported.
- Imported records remain drafts until the admin verifies details, consent, and media access, then publishes them.

### Fields not in the current spreadsheet

The current columns do not include an alumni journey/story, audio/voice link, consent status, organization as a separate field, or a featured flag. Add these as optional admin fields in the website. If the spreadsheet will remain the ongoing source of data, consider adding columns such as `Journey`, `Audio Link`, and `Consent Status` in a later version. Until then, admins can add those details directly in the admin panel.

### Completeness note

The inspected CSV contains 37 data rows. Some rows have blank department, batch, designation, location, photo, or video values. The import must preserve those blanks and provide a completion checklist; it must not block the entire import because a non-required field is missing.

## 14. Confirmed technology decisions

The selected implementation stack is **Next.js + Better Auth + Neon Postgres + Drizzle ORM/schema/migrations**. These are settled choices, not open provider questions. Remaining pre-build decisions are the public visibility policy, number of admins, batch conventions, alumni submission workflow, and college branding.
