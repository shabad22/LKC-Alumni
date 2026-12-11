# Phase 10 — Public alumni story submissions / ਫੇਜ਼ 10 — Public alumni story submissions

## Completed / ਮੁਕੰਮਲ ਕੰਮ

- 🟩 **English:** Added the public `/share-story` page, linked from the public navigation and home-page hero.
  **ਪੰਜਾਬੀ:** Public navigation ਅਤੇ home-page hero ਤੋਂ linked public `/share-story` page ਜੋੜਿਆ।
- 🟩 **English:** Alumni can submit their name, passing batch/year, current designation, department, workplace, location, and story. Server-side validation enforces required fields and length limits; a honeypot filters basic automated submissions.
  **ਪੰਜਾਬੀ:** Alumni ਆਪਣਾ ਨਾਂ, passing batch/year, current designation, department, workplace, location ਅਤੇ story submit ਕਰ ਸਕਦੇ ਹਨ। Server-side validation ਲਾਜ਼ਮੀ fields ਅਤੇ length limits ਲਾਗੂ ਕਰਦੀ ਹੈ; honeypot ਸਧਾਰਨ automated submissions ਨੂੰ ਰੋਕਦਾ ਹੈ।
- 🟩 **English:** The public action hard-codes every submission to `draft`, `consentStatus: pending`, and `featured: false`. The submitter cannot set publication status or consent status.
  **ਪੰਜਾਬੀ:** Public action ਹਰ submission ਨੂੰ `draft`, `consentStatus: pending` ਅਤੇ `featured: false` ਵਜੋਂ hard-code ਕਰਦੀ ਹੈ। Submit ਕਰਨ ਵਾਲਾ publication status ਜਾਂ consent status ਨਹੀਂ ਚੁਣ ਸਕਦਾ।
- 🟩 **English:** Added a clear review journey and receipt explaining that the profile remains private until an administrator reviews it, confirms publication consent, and publishes it. Existing admin editing supports keeping a draft, archiving, or publishing only when consent is granted.
  **ਪੰਜਾਬੀ:** Review process ਅਤੇ receipt ਸਾਫ਼ ਦਿਖਾਏ: profile admin ਵੱਲੋਂ review, publication consent ਦੀ ਪੁਸ਼ਟੀ ਅਤੇ publish ਕਰਨ ਤੱਕ private ਰਹੇਗੀ। Existing admin editor draft ਰੱਖਣ, archive ਕਰਨ ਜਾਂ consent granted ਹੋਣ ਉੱਤੇ ਹੀ publish ਕਰਨ ਦਿੰਦਾ ਹੈ।

## Owner checks / ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** Open `/share-story` while signed out. Submit a story with the required fields and confirmation checkbox. Confirm the page displays a receipt.
   **ਪੰਜਾਬੀ:** Sign out ਰਹਿੰਦੇ `/share-story` ਖੋਲ੍ਹੋ। ਲਾਜ਼ਮੀ fields ਅਤੇ confirmation checkbox ਨਾਲ story submit ਕਰੋ। ਵੇਖੋ ਕਿ receipt ਦਿਖਦੀ ਹੈ।
2. 🟧 **English:** Sign in as an administrator and open **Admin → Alumni records → Drafts**. Find the submission and confirm status is **draft**, consent is **pending**, and it is not visible on the home page or public directory.
   **ਪੰਜਾਬੀ:** Administrator ਵਜੋਂ sign in ਕਰਕੇ **Admin → Alumni records → Drafts** ਖੋਲ੍ਹੋ। Submission ਲੱਭੋ ਅਤੇ ਵੇਖੋ ਕਿ status **draft**, consent **pending** ਹੈ ਅਤੇ ਇਹ home page ਜਾਂ public directory ਉੱਤੇ ਨਹੀਂ ਦਿਖਦੀ।
3. 🟧 **English:** Test each moderation choice: leave one draft unchanged, archive a test submission, then publish another only after recording consent as **Granted**. Confirm only the published/granted profile appears publicly.
   **ਪੰਜਾਬੀ:** Moderation ਦੇ ਤਿੰਨੇ options ਅਜ਼ਮਾਓ: ਇੱਕ draft ਜਿਵੇਂ ਹੈ ਰਹਿਣ ਦਿਓ, test submission archive ਕਰੋ ਅਤੇ ਦੂਜੀ ਨੂੰ consent **Granted** ਦਰਜ ਕਰਨ ਤੋਂ ਬਾਅਦ ਹੀ publish ਕਰੋ। ਵੇਖੋ ਕਿ public site ਉੱਤੇ ਸਿਰਫ਼ published/granted profile ਆਉਂਦੀ ਹੈ।
4. 🟧 **English:** Confirm the story text and name display correctly on the public profile after approval.
   **ਪੰਜਾਬੀ:** Approval ਤੋਂ ਬਾਅਦ public profile ਉੱਤੇ story ਅਤੇ ਨਾਂ ਸਹੀ ਦਿਖਦੇ ਹਨ, ਇਹ ਪੁਸ਼ਟੀ ਕਰੋ।

## Checks and commit / ਜਾਂਚ ਅਤੇ commit

- 🟩 **English:** `npm run build` and `npm run lint` passed. The build includes `/share-story`. A live submission and moderation walkthrough remain owner verification.
  **ਪੰਜਾਬੀ:** `npm run build` ਅਤੇ `npm run lint` ਸਫਲ ਰਹੇ। Build ਵਿੱਚ `/share-story` ਸ਼ਾਮਲ ਹੈ। Live submission ਅਤੇ moderation walkthrough ਤੁਹਾਡੇ ਵੱਲੋਂ verify ਕਰਨਾ ਬਾਕੀ ਹੈ।
- 🟩 **Git commit / Git commit:** `df385d3` — `feat: add public alumni story submissions`
