import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { DB } from "@/db";
import { config } from "@/config";
import { buildServer } from "@/server";
import type { FastifyInstance } from "fastify";

const { handler, getSession } = vi.hoisted(() => ({
  handler: vi.fn(async () => new Response("{}")),
  getSession: vi.fn(async () => null as null | { user: { id: string; role: string } }),
}));
const fakeDb = vi.hoisted(() => {
  const state = { rows: [] as { role: string | null }[] };
  const chain: Record<string, unknown> = {};
  for (const m of ["select", "from", "where"]) chain[m] = () => chain;
  chain.limit = async () => state.rows;
  return Object.assign(chain, { state });
});
vi.mock("../../src/lib/auth", () => ({ auth: { handler, api: { getSession } } }));

describe("social authentication", () => {
  let server: FastifyInstance;
  const ADMIN = new URL(config.ADMIN_URL).origin;
  const WEB = "https://hubdigital.cv";
  const post = (url: string, origin?: string, email = "boss@x.com") =>
    server.inject({ method: "POST", url, headers: origin ? { origin } : {}, payload: { email, password: "x" } });
  const original = config.AUTH_EMAIL_PASSWORD_ENABLED;
  beforeAll(async () => {
    server = await buildServer(fakeDb as unknown as DB);
  });
  afterAll(async () => { await server.close(); });
  afterEach(() => {
    fakeDb.state.rows = [];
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

  describe("admin password sign-in exception (flag off)", () => {
    beforeEach(() => { config.AUTH_EMAIL_PASSWORD_ENABLED = false; });

    it("allows an admin from the admin origin", async () => {
      fakeDb.state.rows = [{ role: "admin" }];
      expect((await post("/v1/auth/sign-in/email", ADMIN)).statusCode).toBe(200);
      expect(handler).toHaveBeenCalledOnce();
    });

    it("refuses an admin from the web origin or without Origin", async () => {
      fakeDb.state.rows = [{ role: "admin" }];
      expect((await post("/v1/auth/sign-in/email", WEB)).statusCode).toBe(403);
      expect((await post("/v1/auth/sign-in/email")).statusCode).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });

    it("refuses normal and unknown users identically from the admin origin", async () => {
      fakeDb.state.rows = [{ role: "user" }];
      const normal = await post("/v1/auth/sign-in/email", ADMIN);
      fakeDb.state.rows = [];
      const unknown = await post("/v1/auth/sign-in/email", ADMIN, "nobody@x.com");
      expect(normal.statusCode).toBe(403);
      expect(unknown.statusCode).toBe(403);
      expect(unknown.json()).toEqual(normal.json());
      expect(handler).not.toHaveBeenCalled();
    });

    it.each([
      "sign-up/email", "request-password-reset", "reset-password",
      "change-password", "set-password", "verify-password",
    ])("keeps %s blocked even for an admin on the admin origin", async (endpoint) => {
      fakeDb.state.rows = [{ role: "admin" }];
      expect((await post(`/v1/auth/${endpoint}`, ADMIN)).statusCode).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });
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
    for (const endpoint of ["sign-in/email", "sign-up/email"]) {
      expect((await post(`/v1/auth/${endpoint}`, WEB)).statusCode).toBe(200);
    }
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("publishes the server option without caching it", async () => {
    for (const enabled of [false, true]) {
      config.AUTH_EMAIL_PASSWORD_ENABLED = enabled;
      const response = await server.inject({ method: "GET", url: "/v1/auth-options" });
      expect(response.json()).toEqual({ data: { emailPasswordEnabled: enabled, adminPasswordEnabled: true, githubEnabled: config.AUTH_GITHUB_ENABLED } });
      expect(response.headers["cache-control"]).toBe("no-store");
    }
  });
});
