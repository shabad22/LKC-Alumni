import { timingSafeEqual } from "node:crypto";
import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema/auth";
import { isAllowedAdminEmail } from "@/lib/admin-access";

const localDevelopmentSecret =
  "lkc-alumni-local-development-secret-change-before-deploying";

export const auth = betterAuth({
  appName: "LKC Alumni",
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : undefined,
  secret:
    process.env.BETTER_AUTH_SECRET ??
    (process.env.NODE_ENV === "production" ? undefined : localDevelopmentSecret),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      adminSetupCode: {
        type: "string",
        required: false,
        input: true,
        returned: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          const expectedCode = Buffer.from(process.env.ADMIN_SETUP_CODE ?? "", "utf8");
          const suppliedCode = Buffer.from(String(newUser.adminSetupCode ?? ""), "utf8");
          const codeMatches =
            expectedCode.length > 0 &&
            suppliedCode.length === expectedCode.length &&
            timingSafeEqual(suppliedCode, expectedCode);

          if (!isAllowedAdminEmail(newUser.email) || !codeMatches) {
            throw new APIError("FORBIDDEN", {
              message: "This email address or admin setup code is not approved.",
            });
          }

          const { adminSetupCode: _adminSetupCode, ...safeUser } = newUser;
          void _adminSetupCode;
          return { data: safeUser };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
