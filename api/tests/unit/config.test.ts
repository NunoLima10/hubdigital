import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { describe, expect, it } from "vitest";
import { envSchema } from "../../src/config";

const example = parseEnv(readFileSync(resolve(__dirname, "../../.env.example"), "utf8"));

describe("contributor environment", () => {
  it.each([
    [undefined, undefined, true, false],
    ["", "", true, false],
    ["github-client", "github-secret", true, true],
    ["github-client", "", false, undefined],
    ["", "github-secret", false, undefined],
  ])("validates GitHub credential pairs (%s, %s)", (GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, valid, enabled) => {
    const result = envSchema.safeParse({ ...example, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET });
    expect(result.success).toBe(valid);
    if (result.success) expect(result.data.AUTH_GITHUB_ENABLED).toBe(enabled);
  });
  it.each([
    ["development", undefined, true],
    ["test", undefined, true],
    ["production", undefined, false],
    ["production", "", false],
    ["development", "false", false],
    ["production", "true", true],
  ])("password auth in %s with override %s is %s", (NODE_ENV, AUTH_EMAIL_PASSWORD_ENABLED, expected) => {
    expect(envSchema.parse({ ...example, NODE_ENV, AUTH_EMAIL_PASSWORD_ENABLED }).AUTH_EMAIL_PASSWORD_ENABLED)
      .toBe(expected);
  });

  it("rejects an invalid password auth flag", () => {
    expect(envSchema.safeParse({ ...example, AUTH_EMAIL_PASSWORD_ENABLED: "invalid" }).success).toBe(false);
  });
  it("accepts the example with optional integrations left blank", () => {
    const config = envSchema.parse(example);
    expect(config.ADMIN_SEED_EMAIL).toBeUndefined();
    expect(config.ADMIN_SEED_PASSWORD).toBeUndefined();
    expect(config.CLOUDFLARE_ENDPOINT).toBeUndefined();
    expect(config.CLOUDFLARE_PUBLIC_URL).toBeUndefined();
    expect(config.ALLOWED_ORIGINS).toContain("http://localhost:5174");
  });

  it.each([
    ["ADMIN_SEED_EMAIL", "invalid-email"],
    ["ADMIN_SEED_PASSWORD", "short"],
    ["AUTH_COOKIE_DOMAIN", "https://hubdigital.cv"],
    ["CLOUDFLARE_ENDPOINT", "invalid-url"],
    ["CLOUDFLARE_PUBLIC_URL", "invalid-url"],
  ])("still rejects invalid configured values for %s", (key, value) => {
    expect(envSchema.safeParse({ ...example, [key]: value }).success).toBe(false);
  });
});
