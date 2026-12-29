import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/login/route";

beforeEach(() => {
  vi.stubEnv("APP_PASSWORD", "right");
  vi.stubEnv("SESSION_SECRET", "secret");
});
afterEach(() => vi.unstubAllEnvs());

const form = (password: string) => POST(new Request("https://x.test/api/login", { method: "POST", body: new URLSearchParams({ password }) }), undefined);

it("signs in a form sent before the page's script is ready", async () => {
  const response = await form("right");
  expect([response.status, response.headers.get("location")]).toEqual([303, "/"]);
  expect(response.headers.get("set-cookie")).toContain("HttpOnly");
});
it("sends a wrong password back to the login page, without repeating it", async () => {
  const response = await form("guess");
  expect([response.status, response.headers.get("location"), response.headers.get("set-cookie")]).toEqual([303, "/login?wrong", null]);
});
it("answers the page's own request with JSON", async () => {
  const send = (password: string) => POST(new Request("https://x.test/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) }), undefined);
  expect((await send("right")).status).toBe(200);
  expect((await send("guess")).status).toBe(401);
});
