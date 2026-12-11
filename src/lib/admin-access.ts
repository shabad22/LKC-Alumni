export function getAllowedAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email: string) {
  return getAllowedAdminEmails().includes(email.trim().toLowerCase());
}

export function isPrimaryAdminEmail(email: string) {
  const primaryAdminEmail = (process.env.PRIMARY_ADMIN_EMAIL ?? getAllowedAdminEmails()[0] ?? "").trim().toLowerCase();
  return Boolean(primaryAdminEmail && primaryAdminEmail === email.trim().toLowerCase());
}

export function isAuthConfigured() {
  return Boolean(
    process.env.DATABASE_URL &&
      process.env.BETTER_AUTH_SECRET &&
      process.env.BETTER_AUTH_URL &&
      getAllowedAdminEmails().length > 0,
  );
}
