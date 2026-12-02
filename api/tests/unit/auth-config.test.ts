import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/config")>();
  return { config: { ...actual.config, AUTH_EMAIL_PASSWORD_ENABLED: false, AUTH_COOKIE_DOMAIN: "hubdigital.cv" } };
});

import { auth, createAdminSeedAuth } from "../../src/lib/auth";

describe("production authentication configuration", () => {
  it("disables password authentication in Better Auth while keeping Google", () => {
    expect(auth.options.emailAndPassword.enabled).toBe(false);
    expect(auth.options.socialProviders.google).toBeDefined();
    expect(auth.options.socialProviders.github).toBeDefined();
  });

  it("shares OAuth and session cookies with the configured subdomains", () => {
    expect(auth.options.advanced.crossSubDomainCookies).toEqual({ enabled: true, domain: "hubdigital.cv" });
  });

  it("enables password registration only on the separate CLI bootstrap instance", () => {
    const seedAuth = createAdminSeedAuth();
    expect(seedAuth.options.emailAndPassword.enabled).toBe(true);
    expect(auth.options.emailAndPassword.enabled).toBe(false);
  });
});
