# Phase 8 — CSV import template / ਫੇਜ਼ 8 — CSV import template

## Completed / ਮੁਕੰਮਲ ਕੰਮ

- 🟩 **English:** Added a downloadable sample CSV at `/alumni-import-template.csv` with the exact headers expected by the existing importer and one clearly labeled example row.
  **ਪੰਜਾਬੀ:** `/alumni-import-template.csv` ਉੱਤੇ downloadable sample CSV ਜੋੜੀ, ਜਿਸ ਵਿੱਚ importer ਵਾਲੇ exact headers ਅਤੇ ਪਛਾਣਯੋਗ example row ਹੈ।
- 🟩 **English:** Added a download card to **Admin → Import CSV** with instructions to edit the template, remove the sample row, keep headers unchanged, save as CSV, then preview before importing.
  **ਪੰਜਾਬੀ:** **Admin → Import CSV** ਵਿੱਚ download card ਅਤੇ ਹਦਾਇਤਾਂ ਜੋੜੀਆਂ: template ਭਰੋ, sample row ਹਟਾਓ, headers ਨਾ ਬਦਲੋ, CSV ਵਜੋਂ save ਕਰੋ ਅਤੇ import ਤੋਂ ਪਹਿਲਾਂ preview ਵੇਖੋ।
- 🟩 **English:** Updated the importer guidance and README to clarify required names, Drive media links, and the sample-row removal step.
  **ਪੰਜਾਬੀ:** Importer ਦੀਆਂ ਹਦਾਇਤਾਂ ਅਤੇ README update ਕੀਤੇ ਤਾਂ ਜੋ ਲਾਜ਼ਮੀ name, Drive media links ਅਤੇ sample row ਹਟਾਉਣ ਦੀ ਗੱਲ ਸਾਫ਼ ਹੋਵੇ।

## Owner checks / ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** Sign in as an administrator, open `/admin/import`, and download the CSV template.
   **ਪੰਜਾਬੀ:** Administrator ਵਜੋਂ sign in ਕਰੋ, `/admin/import` ਖੋਲ੍ਹੋ ਅਤੇ CSV template download ਕਰੋ।
2. 🟧 **English:** Open it in Excel or Google Sheets. Confirm the 11 headers remain in row 1, replace the sample row, and save/download as CSV.
   **ਪੰਜਾਬੀ:** ਇਸਨੂੰ Excel ਜਾਂ Google Sheets ਵਿੱਚ ਖੋਲ੍ਹੋ। ਪੁਸ਼ਟੀ ਕਰੋ ਕਿ row 1 ਵਿੱਚ 11 headers ਉਹੀ ਰਹਿੰਦੇ ਹਨ, sample row ਦੀ ਥਾਂ ਆਪਣਾ data ਪਾਓ ਅਤੇ CSV ਵਜੋਂ save/download ਕਰੋ।
3. 🟧 **English:** Upload the completed CSV and preview it. Confirm names and links map to the expected columns and new records remain drafts.
   **ਪੰਜਾਬੀ:** ਭਰੀ ਹੋਈ CSV upload ਕਰਕੇ preview ਵੇਖੋ। Confirm ਕਰੋ ਕਿ names ਅਤੇ links ਠੀਕ columns ਵਿੱਚ ਆਉਂਦੇ ਹਨ ਅਤੇ ਨਵੇਂ records draft ਹੀ ਰਹਿੰਦੇ ਹਨ।

## Checks and commit / ਜਾਂਚ ਅਤੇ commit

- 🟩 **English:** Template headers were matched against the import parser. `npm run build` and `npm run lint` both passed. Live download and an actual CSV import remain owner checks.
  **ਪੰਜਾਬੀ:** Template headers ਨੂੰ import parser ਨਾਲ ਮਿਲਾਇਆ ਗਿਆ। `npm run build` ਅਤੇ `npm run lint` ਦੋਵੇਂ ਸਫਲ ਰਹੇ। Live download ਅਤੇ ਅਸਲ CSV import ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚਣੇ ਬਾਕੀ ਹਨ।
- 🟩 **Git commit / Git commit:** `c80a0ba` — `feat: add downloadable alumni import template`
