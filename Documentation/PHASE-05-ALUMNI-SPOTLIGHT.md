# Phase 5 — Alumni Spotlight and Sourced Profiles / ਫੇਜ਼ 5 — ਅਲੂਮਨੀ ਸਪੌਟਲਾਈਟ ਅਤੇ ਸਰੋਤਾਂ ਵਾਲੇ ਪ੍ਰੋਫ਼ਾਈਲ

**Date / ਮਿਤੀ:** 9 December 2026
**Goal / ਮਕਸਦ:** Use the Alumni Meet deck and college documentary to add a polished alumni spotlight experience, traceable profile sources, and carefully reviewed alumni records.

## Completed / ਮੁਕੰਮਲ

- 🟩 **English:** Reviewed all 70 slides in `Alumni_Meet_Redesigned.pptx`. Selected nine profiles with photos and usable biographical details. Missing batches, departments, and locations remain blank rather than guessed. The imported copy is [ALUMNI-MEET-FEATURED-IMPORT.csv](ALUMNI-MEET-FEATURED-IMPORT.csv).
  **ਪੰਜਾਬੀ:** `Alumni_Meet_Redesigned.pptx` ਦੀਆਂ ਸਾਰੀਆਂ 70 slides ਪੜ੍ਹੀਆਂ। ਫੋਟੋਆਂ ਅਤੇ ਵਰਤਣਯੋਗ ਜੀਵਨੀ ਜਾਣਕਾਰੀ ਵਾਲੇ 9 ਪ੍ਰੋਫ਼ਾਈਲ ਚੁਣੇ। ਜਿਹੜੇ batch, department ਜਾਂ location ਪੱਕੇ ਨਹੀਂ ਸਨ, ਉਹ ਅੰਦਾਜ਼ੇ ਨਾਲ ਭਰਨ ਦੀ ਥਾਂ ਖਾਲੀ ਛੱਡੇ। Import file [ALUMNI-MEET-FEATURED-IMPORT.csv](ALUMNI-MEET-FEATURED-IMPORT.csv) ਹੈ।
- 🟩 **English:** Added the selected presentation portraits as bundled image files and taught both the CSV importer and admin editor to accept these paths as well as Google Drive photo links. In Phase 6 these files were moved outside `public` and gated by consent/publish status.
  **ਪੰਜਾਬੀ:** ਚੁਣੀਆਂ presentation portraits bundled image files ਵਜੋਂ ਜੋੜੀਆਂ ਅਤੇ CSV importer ਤੇ admin editor ਵਿੱਚ ਇਹ paths ਅਤੇ Google Drive photo links ਮਨਜ਼ੂਰ ਕੀਤੇ। ਫੇਜ਼ 6 ਵਿੱਚ ਇਹ files `public` ਤੋਂ ਬਾਹਰ ਰੱਖ ਕੇ consent/publish status ਨਾਲ ਸੁਰੱਖਿਅਤ ਕੀਤੀਆਂ।
- 🟩 **English:** Added profile source labels and HTTPS source links to the database, admin form, CSV import, public profile, and admin preview. The source URL migration was applied to Neon.
  **ਪੰਜਾਬੀ:** Database, admin form, CSV import, public profile ਅਤੇ admin preview ਵਿੱਚ source labels ਅਤੇ HTTPS source links ਜੋੜੇ। Source URL migration Neon ਉੱਤੇ ਲਾਗੂ ਕੀਤੀ।
- 🟩 **English:** Added the college documentary as a responsive, privacy-enhanced YouTube embed on `/history`, beginning at 3:03, with a direct link to the full video.
  **ਪੰਜਾਬੀ:** `/history` ਉੱਤੇ college documentary ਦਾ responsive, privacy-enhanced YouTube embed 3:03 ਤੋਂ ਜੋੜਿਆ ਅਤੇ ਪੂਰੀ video ਦਾ direct link ਦਿੱਤਾ।
- 🟩 **English:** Imported nine profiles into Neon as `draft` with consent `pending`. None was automatically published. The selected names are Aman Lamba, Harshbir Sangha, Tapan Bhanot, Gurjot Kaur, Madhu Sudan, Sarabjit Singh Cheema, Malkit Singh, Prithviraj Kapoor, and Dr. Barjinder Singh Hamdard.
  **ਪੰਜਾਬੀ:** Neon ਵਿੱਚ 9 profiles `draft` ਅਤੇ consent `pending` ਨਾਲ import ਕੀਤੇ। ਕੋਈ ਵੀ ਆਪਣੇ ਆਪ publish ਨਹੀਂ ਹੋਇਆ। ਚੁਣੇ ਨਾਂ ਹਨ Aman Lamba, Harshbir Sangha, Tapan Bhanot, Gurjot Kaur, Madhu Sudan, Sarabjit Singh Cheema, Malkit Singh, Prithviraj Kapoor ਅਤੇ Dr. Barjinder Singh Hamdard।
- 🟩 **English:** Added the repeatable command `npm run alumni:import:meet`. It skips matching profiles and inserts new rows as unpublished drafts.
  **ਪੰਜਾਬੀ:** ਮੁੜ ਵਰਤਣ ਲਈ `npm run alumni:import:meet` command ਜੋੜੀ। ਇਹ ਮਿਲਦੇ profiles ਛੱਡਦੀ ਹੈ ਅਤੇ ਨਵੇਂ records ਨੂੰ unpublished drafts ਵਜੋਂ ਜੋੜਦੀ ਹੈ।

## Owner checks / ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** Open `/history` and check the video begins near 3:03, plays correctly, and remains usable on a phone-sized screen.
   **ਪੰਜਾਬੀ:** `/history` ਖੋਲ੍ਹੋ ਅਤੇ ਵੇਖੋ ਕਿ video ਲਗਭਗ 3:03 ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ, ਚੱਲਦੀ ਹੈ ਅਤੇ phone screen ਉੱਤੇ ਵੀ ਠੀਕ ਦਿਖਦੀ ਹੈ।
2. 🟧 **English:** Open `/admin/alumni?status=draft`. Review each profile’s name, role, photo, source link, and source date. In particular, reconfirm the latest roles before publication; the Tapan Bhanot order is dated May 2026, Gurjot Kaur’s event report is from 2025, and some older LKC biographies may not reflect current titles.
   **ਪੰਜਾਬੀ:** `/admin/alumni?status=draft` ਖੋਲ੍ਹੋ। ਹਰ profile ਦਾ ਨਾਂ, role, photo, source link ਅਤੇ source date ਚੈੱਕ ਕਰੋ। Publish ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਨਵੇਂ roles ਦੁਬਾਰਾ confirm ਕਰੋ; Tapan Bhanot ਦਾ order May 2026 ਦਾ ਹੈ, Gurjot Kaur ਦੀ event report 2025 ਦੀ ਹੈ ਅਤੇ ਕੁਝ ਪੁਰਾਣੀਆਂ LKC biographies ਵਿੱਚ ਮੌਜੂਦਾ title ਨਾ ਵੀ ਹੋ ਸਕਦਾ ਹੈ।
3. 🟧 **English:** Confirm the alumni relationship and obtain/record publication consent where required. Only then set consent to **Granted** and status to **Published**. Verify that only approved profiles appear on `/` and `/alumni`.
   **ਪੰਜਾਬੀ:** Alumni relationship ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ਜਿੱਥੇ ਲੋੜ ਹੋਵੇ publication consent ਲਵੋ ਅਤੇ record ਕਰੋ। ਉਸ ਤੋਂ ਬਾਅਦ ਹੀ consent **Granted** ਅਤੇ status **Published** ਕਰੋ। ਵੇਖੋ ਕਿ `/` ਅਤੇ `/alumni` ਉੱਤੇ ਸਿਰਫ਼ ਮਨਜ਼ੂਰ profiles ਦਿਖਣ।
4. 🟧 **English:** Confirm each bundled portrait is the correct person and that the college has permission to display it. Replace a portrait with a Drive URL if the provided photo should not be used publicly.
   **ਪੰਜਾਬੀ:** ਹਰ bundled portrait ਸਹੀ ਵਿਅਕਤੀ ਦੀ ਹੈ ਅਤੇ ਕਾਲਜ ਕੋਲ ਉਹ ਦਿਖਾਉਣ ਦੀ ਮਨਜ਼ੂਰੀ ਹੈ, ਇਹ ਪੱਕਾ ਕਰੋ। ਜੇ ਦਿੱਤੀ photo ਜਨਤਕ ਤੌਰ ਉੱਤੇ ਵਰਤਣੀ ਨਹੀਂ, ਤਾਂ ਉਸਨੂੰ Drive URL ਨਾਲ ਬਦਲੋ।

**Database operation / Database ਕਾਰਵਾਈ:** Additive migration applied; 9 draft profiles inserted; 0 existing matches skipped on the first import.
**Git commit / Git commit:** `286072c` — `feat: add sourced alumni spotlights`
