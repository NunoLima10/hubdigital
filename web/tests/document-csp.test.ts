// @vitest-environment node
import { expect, it, vi } from "vitest";
import handler from "@tanstack/react-start/server-entry";
import worker from "../src/server";

vi.mock("@tanstack/react-start/server-entry", () => ({ default: { fetch: vi.fn() } }));

it("gives each document a fresh nonce shared with its renderer", async () => {
  vi.mocked(handler.fetch).mockImplementation(async () => new Response("page", {
    status: 404, headers: { "content-type": "text/html; charset=utf-8" },
  }));
  const nonces = new Set();
  for (let i = 0; i < 2; i++) {
    const response = await worker.fetch(new Request("https://site.test/page", {
      headers: { "x-render-nonce": "client" },
    }), {});
    const nonce = vi.mocked(handler.fetch).mock.lastCall![0].headers.get("x-render-nonce");
    expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    nonces.add(nonce);
    expect(response.headers.get("content-security-policy")).toContain(`'nonce-${nonce}'`);
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.status).toBe(404);
  }
  expect(nonces.size).toBe(2);
});
