import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/config")>();
  return { config: { ...actual.config, AUTH_EMAIL_PASSWORD_ENABLED: false, AUTH_COOKIE_DOMAIN: "hubdigital.cv" } };
});

import { auth, createAdminSeedAuth } from "../../src/lib/auth";

describe("production authentication configuration", () => {
  it("keeps email/password enabled in Better Auth (the route hook gates it) and Google", () => {
    expect(auth.options.emailAndPassword.enabled).toBe(true);
    expect(auth.options.socialProviders.google).toBeDefined();
    expect(auth.options.socialProviders.github).toBeDefined();
  });

  it("shares OAuth and session cookies with the configured subdomains", () => {
    expect(auth.options.advanced.crossSubDomainCookies).toEqual({ enabled: true, domain: "hubdigital.cv" });
  });

  it("keeps the CLI bootstrap instance with password enabled", () => {
    expect(createAdminSeedAuth().options.emailAndPassword.enabled).toBe(true);
  });
});
