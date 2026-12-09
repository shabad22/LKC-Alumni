# Phase 9 — Protected primary administrator and admin removal / ਫੇਜ਼ 9 — ਸੁਰੱਖਿਅਤ primary admin ਅਤੇ admin removal

## Completed / ਮੁਕੰਮਲ ਕੰਮ

- 🟩 **English:** The first email in `ADMIN_EMAILS` is permanently marked in the database as the primary administrator on its first authenticated admin request, and is labeled **Primary admin · protected** in the account list.
  **ਪੰਜਾਬੀ:** ਪਹਿਲੀ authenticated admin request ਉੱਤੇ `ADMIN_EMAILS` ਦੇ ਪਹਿਲੇ email ਨੂੰ database ਵਿੱਚ ਪੱਕੇ ਤੌਰ ਉੱਤੇ primary administrator mark ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਅਤੇ account list ਵਿੱਚ **Primary admin · protected** ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ।
- 🟩 **English:** Added a delete button with a confirmation prompt for other administrator accounts. The current signed-in account has no delete button.
  **ਪੰਜਾਬੀ:** ਹੋਰ administrator accounts ਲਈ confirmation prompt ਵਾਲਾ delete button ਜੋੜਿਆ। ਮੌਜੂਦਾ signed-in account ਲਈ delete button ਨਹੀਂ ਹੁੰਦਾ।
- 🟩 **English:** Added migration `0004_fixed_ultron.sql` for the permanent primary-admin marker. Enforced primary-admin and self-delete restrictions in the server action, and restricted removal to accounts with the `admin` role.
  **ਪੰਜਾਬੀ:** Permanent primary-admin marker ਲਈ migration `0004_fixed_ultron.sql` ਜੋੜੀ। Server action ਵਿੱਚ primary admin ਅਤੇ ਆਪਣੇ account ਨੂੰ delete ਕਰਨ ਉੱਤੇ ਰੋਕ ਲਗਾਈ, ਅਤੇ removal ਸਿਰਫ਼ `admin` role ਵਾਲੇ accounts ਲਈ ਰੱਖੀ।
- 🟩 **English:** Uses Better Auth’s protected remove-user API, which removes the administrator’s account, credentials, and sessions.
  **ਪੰਜਾਬੀ:** Better Auth ਦਾ ਸੁਰੱਖਿਅਤ remove-user API ਵਰਤਿਆ, ਜੋ admin account, credentials ਅਤੇ sessions ਹਟਾਉਂਦਾ ਹੈ।

## Owner checks / ਤੁਹਾਡੇ ਵੱਲੋਂ ਜਾਂਚ

1. 🟧 **English:** Confirm the first email in `ADMIN_EMAILS` is the original primary administrator. On that account’s next admin request, the database records it as the permanent primary account.
   **ਪੰਜਾਬੀ:** ਪੁਸ਼ਟੀ ਕਰੋ ਕਿ `ADMIN_EMAILS` ਦਾ ਪਹਿਲਾ email ਅਸਲ primary administrator ਦਾ ਹੈ। ਉਸ account ਦੀ ਅਗਲੀ admin request ਉੱਤੇ database ਇਸਨੂੰ ਪੱਕੇ primary account ਵਜੋਂ ਦਰਜ ਕਰੇਗਾ।
2. 🟧 **English:** Open `/admin/users`. Confirm the primary account shows **Primary admin · protected**, and a second administrator has a **Delete admin** button.
   **ਪੰਜਾਬੀ:** `/admin/users` ਖੋਲ੍ਹੋ। ਵੇਖੋ ਕਿ primary account ਉੱਤੇ **Primary admin · protected** ਹੈ ਅਤੇ ਦੂਜੇ administrator ਲਈ **Delete admin** button ਹੈ।
3. 🟧 **English:** Cancel the confirmation prompt once and confirm nothing is removed. Then delete a test secondary admin, sign out, and confirm that deleted account can no longer sign in while the primary admin still can.
   **ਪੰਜਾਬੀ:** Confirmation prompt ਇੱਕ ਵਾਰ cancel ਕਰੋ ਅਤੇ ਵੇਖੋ ਕਿ account ਨਹੀਂ ਹਟਦਾ। ਫਿਰ test secondary admin delete ਕਰੋ, sign out ਕਰਕੇ ਪੁਸ਼ਟੀ ਕਰੋ ਕਿ deleted account sign in ਨਹੀਂ ਕਰ ਸਕਦਾ ਪਰ primary admin ਕਰ ਸਕਦਾ ਹੈ।

## Checks and commit / ਜਾਂਚ ਅਤੇ commit

- 🟩 **English:** Migration `0004_fixed_ultron.sql` applied successfully to Neon. `npm run build` and `npm run lint` both passed. Actual deletion and sign-in checks remain owner verification.
  **ਪੰਜਾਬੀ:** Migration `0004_fixed_ultron.sql` Neon ਉੱਤੇ ਸਫਲਤਾਪੂਰਵਕ ਲਾਗੂ ਹੋਈ। `npm run build` ਅਤੇ `npm run lint` ਦੋਵੇਂ ਸਫਲ ਰਹੇ। ਅਸਲ deletion ਅਤੇ sign-in checks ਤੁਹਾਡੇ ਵੱਲੋਂ verify ਕਰਨੇ ਬਾਕੀ ਹਨ।
- 🟩 **Git commit / Git commit:** `6781a25` — `feat: protect primary admin and allow admin removal`
