# Phase 11 — Official owner administrator / ਫੇਜ਼ 11 — ਅਧਿਕਾਰਤ owner administrator

## Completed / ਮੁਕੰਮਲ ਕੰਮ

- 🟩 **English:** Added a dedicated `PRIMARY_ADMIN_EMAIL` setting. For LKC it is configured as `edata@lkc.ac.in`; primary ownership no longer depends on the order of `ADMIN_EMAILS`.
  **ਪੰਜਾਬੀ:** ਵੱਖਰੀ `PRIMARY_ADMIN_EMAIL` setting ਜੋੜੀ। LKC ਲਈ ਇਹ `edata@lkc.ac.in` ਹੈ; ਹੁਣ primary ownership `ADMIN_EMAILS` ਦੀ ਲਿਸਟ ਦੇ order ਉੱਤੇ ਨਿਰਭਰ ਨਹੀਂ ਕਰਦੀ।
- 🟩 **English:** The primary marker follows the existing user account. The owner can update the existing primary account from its old email to `edata@lkc.ac.in` while keeping its password and account history.
  **ਪੰਜਾਬੀ:** Primary marker ਮੌਜੂਦਾ user account ਨਾਲ ਜੁੜਿਆ ਰਹਿੰਦਾ ਹੈ। Owner ਪੁਰਾਣੇ email ਵਾਲੇ ਮੌਜੂਦਾ primary account ਨੂੰ password ਅਤੇ account history ਬਰਕਰਾਰ ਰੱਖਦਿਆਂ `edata@lkc.ac.in` ਕਰ ਸਕਦਾ ਹੈ।
- 🟩 **English:** Only the protected primary owner can create or remove admin accounts and update admin email addresses. The primary account cannot be deleted or changed away from the configured owner email.
  **ਪੰਜਾਬੀ:** ਸਿਰਫ਼ protected primary owner ਹੀ admin accounts ਬਣਾ ਜਾਂ ਹਟਾ ਸਕਦਾ ਹੈ ਅਤੇ admin email addresses ਬਦਲ ਸਕਦਾ ਹੈ। Primary account delete ਨਹੀਂ ਹੋ ਸਕਦਾ ਅਤੇ ਇਸਦਾ email configured owner address ਤੋਂ ਵੱਖਰਾ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ।
- 🟩 **English:** Updated the local `.env.local` owner and admin allowlist to `edata@lkc.ac.in`. No database account was changed because the Neon connection was unavailable from this environment.
  **ਪੰਜਾਬੀ:** Local `.env.local` ਵਿੱਚ owner ਅਤੇ admin allowlist `edata@lkc.ac.in` ਕੀਤੀ। ਇਸ environment ਤੋਂ Neon connection ਉਪਲਬਧ ਨਾ ਹੋਣ ਕਰਕੇ database account ਨਹੀਂ ਬਦਲਿਆ ਗਿਆ।

## Owner verification / ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** Restart the local app and sign in with the currently working primary account. Do not create a separate `edata@lkc.ac.in` account first. Open **Admin → Admin accounts**. The existing primary account should be marked protected, and its email update field should be set to `edata@lkc.ac.in`.
   **ਪੰਜਾਬੀ:** Local app restart ਕਰਕੇ ਮੌਜੂਦਾ ਕੰਮ ਕਰਦੇ primary account ਨਾਲ sign in ਕਰੋ। **Admin → Admin accounts** ਖੋਲ੍ਹੋ। ਮੌਜੂਦਾ primary account protected ਦਿਖਣਾ ਚਾਹੀਦਾ ਹੈ ਅਤੇ email update field `edata@lkc.ac.in` ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ।
2. 🟧 **English:** Submit the email update for that primary account. Sign out, then sign in using `edata@lkc.ac.in` and the same password. Confirm it remains protected and can create an admin account.
   **ਪੰਜਾਬੀ:** ਉਸ primary account ਲਈ email update submit ਕਰੋ। Sign out ਕਰਕੇ `edata@lkc.ac.in` ਅਤੇ ਉਹੀ password ਵਰਤ ਕੇ sign in ਕਰੋ। ਪੁਸ਼ਟੀ ਕਰੋ ਕਿ account protected ਹੈ ਅਤੇ ਨਵਾਂ admin ਬਣਾ ਸਕਦਾ ਹੈ।
3. 🟧 **English:** Change a secondary admin email from the owner panel and confirm that account can sign in with the new address. Confirm the secondary admin cannot create, change, or remove admin accounts.
   **ਪੰਜਾਬੀ:** Owner panel ਤੋਂ secondary admin email ਬਦਲੋ ਅਤੇ ਵੇਖੋ ਕਿ ਉਹ account ਨਵੇਂ address ਨਾਲ sign in ਕਰ ਸਕਦਾ ਹੈ। ਪੁਸ਼ਟੀ ਕਰੋ ਕਿ secondary admin ਹੋਰ admin accounts ਬਣਾ, ਬਦਲ ਜਾਂ ਹਟਾ ਨਹੀਂ ਸਕਦਾ।
4. 🟧 **English:** Set the same `PRIMARY_ADMIN_EMAIL=edata@lkc.ac.in` and `ADMIN_EMAILS=edata@lkc.ac.in` values in Vercel Production before deploying. Keep secrets and environment files out of Git.
   **ਪੰਜਾਬੀ:** Deploy ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ Vercel Production ਵਿੱਚ ਵੀ `PRIMARY_ADMIN_EMAIL=edata@lkc.ac.in` ਅਤੇ `ADMIN_EMAILS=edata@lkc.ac.in` ਰੱਖੋ। Secrets ਅਤੇ environment files ਨੂੰ Git ਤੋਂ ਬਾਹਰ ਰੱਖੋ।

## Checks and commit / ਜਾਂਚ ਅਤੇ commit

- 🟩 **English:** Build, lint, and diff checks passed. The live owner email update and sign-in checks require the owner to perform the steps above.
  **ਪੰਜਾਬੀ:** Implementation verification ਤੋਂ ਬਾਅਦ build ਅਤੇ lint ਦੇ ਨਤੀਜੇ ਇੱਥੇ ਲਿਖੇ ਜਾਣਗੇ। Live owner email update ਅਤੇ sign-in checks ਤੁਹਾਡੇ ਵੱਲੋਂ ਉੱਪਰ ਦਿੱਤੇ steps ਨਾਲ ਕਰਨੇ ਹਨ।
