import { afterEach, describe, expect, it, vi } from "vitest";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { auth } from "../../src/lib/auth";

describe("GitHub OAuth with the application configuration", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [true, true, true],
    [true, false, false],
    [false, true, false],
  ])("links the existing user only with verified local (%s) and GitHub (%s) emails", async (localVerified, githubVerified, shouldLink) => {
    const now = new Date();
    const database = {
      user: [{ id: "existing-user", name: "Existing user", email: "member@example.com", emailVerified: localVerified, createdAt: now, updatedAt: now }],
      account: [{ id: "google-account", userId: "existing-user", providerId: "google", accountId: "google-id", createdAt: now, updatedAt: now }],
      session: [],
      verification: [],
    };
    const testAuth = betterAuth({
      ...auth.options,
      advanced: { ...auth.options.advanced, crossSubDomainCookies: { enabled: false } },
      database: memoryAdapter(database),
      databaseHooks: {},
      trustedOrigins: ["http://localhost:5173"],
    });
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url === "https://github.com/login/oauth/access_token") {
        return Response.json({ access_token: "github-token", token_type: "bearer", scope: "read:user,user:email" });
      }
      // GitHub users can keep their public email private. Better Auth must
      // retrieve it and its verification status from /user/emails.
      if (url === "https://api.github.com/user") {
        return Response.json({ id: 123, login: "member", name: "GitHub name", email: null });
      }
      if (url === "https://api.github.com/user/emails") {
        return Response.json([{ email: "member@example.com", primary: true, verified: githubVerified }]);
      }
      throw new Error(`Unexpected OAuth request: ${url}`);
    }));

    const start = await testAuth.handler(new Request("http://localhost:3001/v1/auth/sign-in/social", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin: "http://localhost:5173" },
      body: JSON.stringify({ provider: "github", callbackURL: "http://localhost:5173/dashboard/releases" }),
    }));
    expect(start.status).toBe(200);
    const startBody = await start.json() as { url: string };
    const authorization = new URL(startBody.url);
    expect(authorization.origin).toBe("https://github.com");
    expect(authorization.searchParams.get("redirect_uri")).toBe("http://localhost:3001/v1/auth/callback/github");
    expect(authorization.searchParams.get("scope")).toContain("user:email");
    const cookie = start.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
    const callback = await testAuth.handler(new Request(
      `http://localhost:3001/v1/auth/callback/github?code=test-code&state=${authorization.searchParams.get("state")}`,
      { headers: { cookie } },
    ));

    expect(callback.status).toBe(302);
    expect(database.user).toHaveLength(1);
    if (shouldLink) {
      expect(callback.headers.get("location")).toBe("http://localhost:5173/dashboard/releases");
      expect(database.account).toHaveLength(2);
      expect(database.account.find((account) => account.providerId === "github")?.userId).toBe("existing-user");
      expect(database.user[0].name).toBe("Existing user");
      expect(database.session).toHaveLength(1);
    } else {
      expect(callback.headers.get("location")).toContain("account_not_linked");
      expect(database.account).toHaveLength(1);
      expect(database.session).toHaveLength(0);
    }
  });
});
