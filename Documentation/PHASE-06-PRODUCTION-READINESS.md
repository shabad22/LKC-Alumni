# Phase 6 — Production Readiness Review / ਫੇਜ਼ 6 — ਪ੍ਰੋਡਕਸ਼ਨ ਤਿਆਰੀ ਦੀ ਸਮੀਖਿਆ

**Date / ਮਿਤੀ:** 9 December 2026

**Goal / ਮਕਸਦ:** Review the complete alumni website, fix launch-blocking defects, and record checks to complete before Vercel deployment.

**Scope / ਦਾਇਰਾ:** Phases 1–5 delivered the MVP website. This phase reviews production readiness; it does not deploy the site.

## Completed / ਮੁਕੰਮਲ

- 🟩 **English:** Reviewed the public homepage, history page, sign-in, alumni directory/profile routes, admin redirect, auth configuration, database access patterns, and image privacy behavior.
  **ਪੰਜਾਬੀ:** Public homepage, history page, sign-in, alumni directory/profile routes, admin redirect, auth configuration, database access patterns ਅਤੇ image privacy ਦੀ ਸਮੀਖਿਆ ਕੀਤੀ।
- 🟩 **English:** Fixed the production styling defect. Tailwind utility styles were missing from the Webpack production build because only the Turbopack integration was configured. Added `@tailwindcss/postcss` and `postcss.config.mjs`; the production CSS now contains layout utilities and the blue/saffron design renders correctly.
  **ਪੰਜਾਬੀ:** Production styling ਦੀ ਕਮੀ ਠੀਕ ਕੀਤੀ। Webpack build ਵਿੱਚ Tailwind utility styles ਨਹੀਂ ਬਣ ਰਹੀਆਂ ਸਨ ਕਿਉਂਕਿ ਸਿਰਫ਼ Turbopack integration ਸੀ। `@tailwindcss/postcss` ਅਤੇ `postcss.config.mjs` ਜੋੜੇ; ਹੁਣ production CSS ਵਿੱਚ layout utilities ਹਨ ਅਤੇ blue/saffron design ਠੀਕ ਦਿਖਦਾ ਹੈ।
- 🟩 **English:** Moved the nine bundled presentation portraits out of `public/` into `private/alumni-photos/`. Added `/api/alumni-photo/[filename]`, which serves a portrait only to an approved admin for review or when its profile is published with consent granted. Updated alumni photo URL handling and admin preview. Vercel’s output trace contains all nine files.
  **ਪੰਜਾਬੀ:** Presentation ਦੀਆਂ 9 portraits ਨੂੰ `public/` ਤੋਂ `private/alumni-photos/` ਵਿੱਚ ਲਿਜਾਇਆ। `/api/alumni-photo/[filename]` ਬਣਾਇਆ, ਜੋ portrait ਸਿਰਫ਼ ਮਨਜ਼ੂਰ admin ਨੂੰ review ਲਈ ਜਾਂ profile publish ਅਤੇ consent granted ਹੋਣ ਤੋਂ ਬਾਅਦ ਦਿਖਾਉਂਦਾ ਹੈ। Alumni photo URL handling ਅਤੇ admin preview ਵੀ update ਕੀਤੇ। Vercel output trace ਵਿੱਚ ਸਾਰੀਆਂ 9 files ਹਨ।
- 🟩 **English:** Corrected the README’s outdated sign-up instructions: administrator account creation is closed; use the existing allowlisted administrator account.
  **ਪੰਜਾਬੀ:** README ਵਿੱਚ ਪੁਰਾਣੀਆਂ sign-up ਹਦਾਇਤਾਂ ਠੀਕ ਕੀਤੀਆਂ: ਨਵੇਂ administrator accounts ਬਣਾਉਣੇ ਬੰਦ ਹਨ; ਮੌਜੂਦਾ allowlisted admin account ਨਾਲ sign in ਕਰੋ।
- 🟩 **English:** Verified without printing secret values that the local `.env.local` contains `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `ADMIN_EMAILS`; the intended `mslehal@lkc.ac.in` address is allowlisted locally.
  **ਪੰਜਾਬੀ:** Secret values ਦਿਖਾਏ ਬਿਨਾਂ ਪੁਸ਼ਟੀ ਕੀਤੀ ਕਿ local `.env.local` ਵਿੱਚ `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` ਅਤੇ `ADMIN_EMAILS` ਹਨ; `mslehal@lkc.ac.in` local allowlist ਵਿੱਚ ਹੈ।
- 🟩 **English:** Production build passed (`npm run build`), ESLint passed (`npm run lint`), and `git diff --check` reported no whitespace errors.
  **ਪੰਜਾਬੀ:** Production build (`npm run build`), ESLint (`npm run lint`) ਸਫਲ ਰਹੇ ਅਤੇ `git diff --check` ਵਿੱਚ whitespace ਗਲਤੀਆਂ ਨਹੀਂ ਮਿਲੀਆਂ।
- 🟩 **English:** Started the production server and the Turbopack development server. Both served the homepage and sign-in correctly; both generated CSS files returned 200 and contained the expected Tailwind layout utilities.
  **ਪੰਜਾਬੀ:** Production server ਅਤੇ Turbopack development server ਚਲਾਏ। ਦੋਵਾਂ ਨੇ homepage ਅਤੇ sign-in ਠੀਕ ਦਿਖਾਏ; ਦੋਵਾਂ ਦੀ CSS files ਨੇ 200 ਦਿੱਤਾ ਅਤੇ Tailwind layout utilities ਮੌਜੂਦ ਸਨ।
- 🟩 **English:** Production smoke checks: `/`, `/history`, `/alumni`, and `/sign-in` returned 200; `/sign-up` redirected to `/sign-in`; unauthenticated `/admin` redirected to `/sign-in`; both the old public portrait path and anonymous access to a draft portrait returned 404. The production CSS returned 200 and contained `.relative` and `.grid` utilities.
  **ਪੰਜਾਬੀ:** Production smoke checks: `/`, `/history`, `/alumni` ਅਤੇ `/sign-in` ਨੇ 200 ਦਿੱਤਾ; `/sign-up` ਨੇ `/sign-in` ਵੱਲ redirect ਕੀਤਾ; ਬਿਨਾਂ login `/admin` ਨੇ `/sign-in` ਵੱਲ redirect ਕੀਤਾ; ਪੁਰਾਣਾ public portrait path ਅਤੇ draft portrait ਦੀ anonymous request ਦੋਵੇਂ 404 ਰਹੇ। Production CSS ਨੇ 200 ਦਿੱਤਾ ਅਤੇ `.relative` ਤੇ `.grid` utilities ਮੌਜੂਦ ਸਨ।
- 🟩 **English:** Reviewed the UI in a production browser at desktop width. Homepage contrast, navigation, hero, history content, and history timeline are visible and styled as intended.
  **ਪੰਜਾਬੀ:** Desktop width ਉੱਤੇ production browser ਵਿੱਚ UI ਵੇਖੀ। Homepage contrast, navigation, hero, history content ਅਤੇ timeline ਸਾਫ਼ ਅਤੇ ਠੀਕ style ਨਾਲ ਦਿਖੇ।

## Owner checks before launch / ਲਾਂਚ ਤੋਂ ਪਹਿਲਾਂ ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** In `/admin/alumni?status=draft`, review all nine imported profiles. Confirm each person, current designation, source, and portrait. These profiles are intentionally drafts with consent pending; publish only after the college confirms identity, accuracy, and permission to publish. A presentation or a public web page by itself is not proof of consent.
   **ਪੰਜਾਬੀ:** `/admin/alumni?status=draft` ਵਿੱਚ ਸਾਰੇ 9 imported profiles ਵੇਖੋ। ਹਰ ਵਿਅਕਤੀ, ਮੌਜੂਦਾ designation, source ਅਤੇ portrait ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ। ਇਹ ਜਾਣਬੁੱਝ ਕੇ draft ਅਤੇ consent pending ਹਨ; ਕਾਲਜ ਵੱਲੋਂ ਪਛਾਣ, ਜਾਣਕਾਰੀ ਅਤੇ publish ਕਰਨ ਦੀ ਇਜਾਜ਼ਤ ਦੀ ਪੁਸ਼ਟੀ ਤੋਂ ਬਾਅਦ ਹੀ publish ਕਰੋ। Presentation ਜਾਂ public webpage ਆਪਣੇ ਆਪ consent ਦਾ ਸਬੂਤ ਨਹੀਂ।
2. 🟧 **English:** Confirm the production admin allowlist is exactly the intended account(s), starting with `mslehal@lkc.ac.in`. Do not add a public sign-up flow.
   **ਪੰਜਾਬੀ:** ਪੱਕਾ ਕਰੋ ਕਿ production admin allowlist ਵਿੱਚ ਸਿਰਫ਼ ਮਨਜ਼ੂਰ account(s) ਹਨ; ਸ਼ੁਰੂਆਤ `mslehal@lkc.ac.in` ਨਾਲ। Public sign-up ਮੁੜ ਚਾਲੂ ਨਾ ਕਰੋ।
3. 🟧 **English:** Before Vercel deployment, add the production environment variables: `DATABASE_URL` (Neon pooled URL), `BETTER_AUTH_SECRET` (a production-only random secret), `BETTER_AUTH_URL` (the final Vercel/custom domain, with scheme), and `ADMIN_EMAILS`. Add `DATABASE_URL_UNPOOLED` only if deployment-time migrations are intentionally configured. Keep secrets out of Git and browser-visible variables.
   **ਪੰਜਾਬੀ:** Vercel deploy ਤੋਂ ਪਹਿਲਾਂ production environment variables ਜੋੜੋ: `DATABASE_URL` (Neon pooled URL), `BETTER_AUTH_SECRET` (production ਲਈ ਵੱਖਰਾ random secret), `BETTER_AUTH_URL` (ਆਖ਼ਰੀ Vercel/custom domain, scheme ਸਮੇਤ) ਅਤੇ `ADMIN_EMAILS`। `DATABASE_URL_UNPOOLED` ਸਿਰਫ਼ ਤਾਂ ਜੋੜੋ ਜੇ deployment-time migrations ਜਾਣਬੁੱਝ ਕੇ configure ਕੀਤੀਆਂ ਹਨ। Secrets Git ਜਾਂ browser-visible variables ਵਿੱਚ ਨਾ ਰੱਖੋ।
4. 🟧 **English:** Confirm the production Neon branch already has every migration, including the Phase 5 profile-source migration. Apply any pending migration deliberately before routing public traffic.
   **ਪੰਜਾਬੀ:** ਪੱਕਾ ਕਰੋ ਕਿ production Neon branch ਉੱਤੇ ਸਾਰੀਆਂ migrations ਹਨ, Phase 5 profile-source migration ਸਮੇਤ। Public traffic ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ pending migration ਸੋਚ-ਸਮਝ ਕੇ ਲਾਗੂ ਕਰੋ।
5. 🟧 **English:** After the first Vercel deploy, verify `/`, `/history`, `/alumni`, `/sign-in`, and `/admin`; sign in with the existing admin; confirm logout; then verify a draft portrait stays private and a profile portrait appears only after consent is granted and the profile is published. Check any Google Drive media permissions separately.
   **ਪੰਜਾਬੀ:** ਪਹਿਲੇ Vercel deploy ਤੋਂ ਬਾਅਦ `/`, `/history`, `/alumni`, `/sign-in` ਅਤੇ `/admin` ਵੇਖੋ; ਮੌਜੂਦਾ admin ਨਾਲ sign in ਅਤੇ logout ਚੈੱਕ ਕਰੋ; ਫਿਰ draft portrait private ਰਹੇ ਅਤੇ consent granted ਤੇ profile published ਹੋਣ ਮਗਰੋਂ ਹੀ public ਹੋਵੇ, ਇਹ ਪੁਸ਼ਟੀ ਕਰੋ। Google Drive media permissions ਵੱਖਰੇ ਤੌਰ ’ਤੇ ਚੈੱਕ ਕਰੋ।
6. 🟧 **English:** `npm audit --omit=dev` reported four moderate esbuild advisories concerning access to a development server. The suggested `npm audit fix --force` would downgrade Drizzle Kit to `0.18.1`, a breaking change, so it was not applied. Review a compatible Drizzle Kit/toolchain upgrade separately; do not expose the development server to an untrusted network.
   **ਪੰਜਾਬੀ:** `npm audit --omit=dev` ਨੇ esbuild ਦੇ development server ਤੱਕ ਪਹੁੰਚ ਨਾਲ ਸਬੰਧਤ 4 moderate advisories ਦਿਖਾਈਆਂ। ਸੁਝਾਈ `npm audit fix --force` Drizzle Kit ਨੂੰ breaking version `0.18.1` ਤੱਕ downgrade ਕਰੇਗੀ, ਇਸ ਲਈ ਇਹ ਨਹੀਂ ਚਲਾਈ। Untrusted network ਉੱਤੇ dev server ਵਰਤਣ ਤੋਂ ਪਹਿਲਾਂ compatible Drizzle Kit/toolchain upgrade ਵੱਖਰੇ ਤੌਰ ’ਤੇ ਵੇਖੋ।

## Next phase / ਅਗਲਾ ਫੇਜ਼

⬜ **Phase 7 — Vercel deployment and public URL / ਫੇਜ਼ 7 — Vercel deployment ਅਤੇ public URL.** The MVP feature set is complete for the current scope. No additional product feature is required before a controlled launch; finish the owner checks above first. Optional later work includes alumni self-submission with a consent workflow, profile correction requests, and privacy/contact pages.

⬜ **Phase 7 — Vercel deployment and public URL / ਫੇਜ਼ 7 — Vercel deployment ਅਤੇ public URL.** ਮੌਜੂਦਾ scope ਲਈ MVP ਦੇ ਲੋੜੀਂਦੇ features ਪੂਰੇ ਹਨ। Controlled launch ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਵਾਧੂ product feature ਲਾਜ਼ਮੀ ਨਹੀਂ; ਪਹਿਲਾਂ ਉੱਪਰ ਦਿੱਤੀਆਂ owner checks ਪੂਰੀਆਂ ਕਰੋ। ਬਾਅਦ ਵਿੱਚ alumni self-submission ਨਾਲ consent workflow, profile correction requests ਅਤੇ privacy/contact pages ਚਾਹੋ ਤਾਂ ਜੋੜ ਸਕਦੇ ਹਾਂ।

**Git commit / Git commit:** `d14dcbb` — `fix: harden production rendering and alumni photo privacy`
