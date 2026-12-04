import { config } from "@/config";
import { db } from "@/db";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { NotificationsService } from "@/modules/notifications/notifications-services";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin as adminPlugin } from "better-auth/plugins";
import { ac as ADMIN_AC, ADMIN_ROLES, ROLES_AC } from "./plugins/admin";

const authConfig = {
  trustedOrigins: config.ALLOWED_ORIGINS,
  baseURL: config.BETTER_AUTH_URL,
  secret: config.BETTER_AUTH_SECRET,
  basePath: "/v1/auth",
  advanced: {
    crossSubDomainCookies: {
      enabled: Boolean(config.AUTH_COOKIE_DOMAIN),
      domain: config.AUTH_COOKIE_DOMAIN,
    },
  },
  database: drizzleAdapter(db, { provider: "pg", usePlural: true }),
  emailAndPassword: {
    // Always on in better-auth; the /v1/auth hook decides who may use it
    // (see plugins/better-auth.ts). Public sign-up etc. stay blocked there.
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  account: {
    accountLinking: {
      enabled: true,
      requireLocalEmailVerified: true,
      allowDifferentEmails: false,
      // Only link identities whose provider confirms their email is verified.
      trustedProviders: [],
    },
  },
  socialProviders: {
    ...(config.AUTH_GITHUB_ENABLED ? {
      github: {
        clientId: config.GITHUB_CLIENT_ID!,
        clientSecret: config.GITHUB_CLIENT_SECRET!,
        scope: ["read:user", "user:email"],
      },
    } : {}),
    google: {
      clientId: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Runs once per new account, whether by email or social sign-in.
        after: async (user) => {
          NotificationsService.userSignedUp(user);
        },
      },
    },
  },
  plugins: [
    adminPlugin({
      defaultRole: "user",
      adminRoles: ADMIN_ROLES,
      ac: ADMIN_AC,
      roles: ROLES_AC,
    }),
  ],
  user: {
    additionalFields: {
      onboardedAt: {
        input: false,
        type: "date",
        required: false,
      },
      eligibilityConfirmedAt: {
        type: "date",
        required: false,
        input: false,
      },
      // `input: false` is load-bearing: without it these are writable through
      // updateUser and an account could lift its own sanction.
      shadowBannedAt: {
        type: "date",
        required: false,
        input: false,
        returned: false,
      },
      shadowBannedBy: {
        type: "string",
        required: false,
        input: false,
        returned: false,
      },
      shadowBanReason: {
        type: "string",
        required: false,
        input: false,
        returned: false,
      },
    },
  },
} satisfies BetterAuthOptions;

export const auth = betterAuth(authConfig) as ReturnType<
  typeof betterAuth<typeof authConfig>
>;

// CLI bootstrap only: creating the first administrator must keep working when
// the public server refuses password authentication. Never mounted as a route.
export function createAdminSeedAuth() {
  return betterAuth({
    ...authConfig,
    emailAndPassword: { ...authConfig.emailAndPassword, enabled: true },
  });
}
