import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { DB } from "@/db";
import { config } from "@/config";
import { buildServer } from "@/server";
import type { FastifyInstance } from "fastify";

const { handler, getSession } = vi.hoisted(() => ({
  handler: vi.fn(async () => new Response("{}")),
  getSession: vi.fn(async () => null as null | { user: { id: string; role: string } }),
}));
vi.mock("../../src/lib/auth", () => ({ auth: { handler, api: { getSession } } }));

describe("social authentication", () => {
  let server: FastifyInstance;
  const original = config.AUTH_EMAIL_PASSWORD_ENABLED;
  beforeAll(async () => {
    server = await buildServer({} as DB);
  });
  afterAll(async () => { await server.close(); });
  afterEach(() => {
    config.AUTH_EMAIL_PASSWORD_ENABLED = original;
    vi.clearAllMocks();
    getSession.mockResolvedValue(null);
  });

  it.each([
    "sign-in/email", "sign-up/email", "request-password-reset", "reset-password",
    "change-password", "set-password", "verify-password", "sign-in/%65mail/", "reset-password/old-token",
  ])("refuses direct calls to %s when disabled", async (endpoint) => {
    config.AUTH_EMAIL_PASSWORD_ENABLED = false;
    const response = await server.inject({ method: "POST", url: `/v1/auth/${endpoint}?test=1`, payload: {} });
    expect(response.statusCode).toBe(403);
    expect(response.json().error.code).toBe("EMAIL_PASSWORD_DISABLED");
    expect(handler).not.toHaveBeenCalled();
  });

  it("also refuses password login for staff", async () => {
    config.AUTH_EMAIL_PASSWORD_ENABLED = false;
    getSession.mockResolvedValue({ user: { id: "admin", role: "admin" } });
    const response = await server.inject({ method: "POST", url: "/v1/auth/sign-in/email", payload: {} });
    expect(response.statusCode).toBe(403);
    expect(handler).not.toHaveBeenCalled();
  });

  it("keeps social login, both callbacks, sessions and sign-out available", async () => {
    config.AUTH_EMAIL_PASSWORD_ENABLED = false;
    for (const [method, endpoint] of [
      ["POST", "sign-in/social"], ["GET", "callback/google"],
      ["GET", "callback/github"],
      ["GET", "get-session"], ["POST", "sign-out"],
    ] as const) {
      const response = await server.inject({ method, url: `/v1/auth/${endpoint}` });
      expect(response.statusCode).toBe(200);
    }
    expect(handler).toHaveBeenCalledTimes(5);
  });

  it("allows password auth when explicitly enabled", async () => {
    config.AUTH_EMAIL_PASSWORD_ENABLED = true;
    const response = await server.inject({ method: "POST", url: "/v1/auth/sign-in/email", payload: {} });
    expect(response.statusCode).toBe(200);
    expect(handler).toHaveBeenCalledOnce();
  });

  it("publishes the server option without caching it", async () => {
    for (const enabled of [false, true]) {
      config.AUTH_EMAIL_PASSWORD_ENABLED = enabled;
      const response = await server.inject({ method: "GET", url: "/v1/auth-options" });
      expect(response.json()).toEqual({ data: { emailPasswordEnabled: enabled, githubEnabled: config.AUTH_GITHUB_ENABLED } });
      expect(response.headers["cache-control"]).toBe("no-store");
    }
  });
});
