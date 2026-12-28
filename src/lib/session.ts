/** Login for one shared password. The cookie holds an expiry date and its signature, nothing personal. */
export const SESSION_COOKIE = "terriq_session";
export const SESSION_DAYS = 60;

const encoder = new TextEncoder();
const toHex = (bytes: ArrayBuffer) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");

async function sign(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

export type Access = { mode: "open" } | { mode: "misconfigured" } | { mode: "password"; password: string; secret: string };

/** Without a password the app is open on a developer's machine, and closed everywhere else. */
export function accessConfig(env: Record<string, string | undefined> = process.env): Access {
  const { APP_PASSWORD: password, SESSION_SECRET: secret, NODE_ENV } = env;
  if (password && secret) return { mode: "password", password, secret };
  return NODE_ENV === "production" ? { mode: "misconfigured" } : { mode: "open" };
}

/** The password is part of the key, so changing it signs everybody out. */
const keyOf = (access: { password: string; secret: string }) => `${access.secret}:${access.password}`;

export async function createSession(access: { password: string; secret: string }, now = Date.now()): Promise<string> {
  const expires = String(now + SESSION_DAYS * 86_400_000);
  return `${expires}.${await sign(expires, keyOf(access))}`;
}

export async function isValidSession(cookie: string | undefined, access: { password: string; secret: string }, now = Date.now()): Promise<boolean> {
  const [expires, signature] = cookie?.split(".") ?? [];
  if (!expires || !signature || !(Number(expires) > now)) return false;
  return sameText(signature, await sign(expires, keyOf(access)));
}

export async function isPassword(attempt: string, access: { password: string; secret: string }): Promise<boolean> {
  // Comparing signatures hides the length of the real password.
  return sameText(await sign(attempt, access.secret), await sign(access.password, access.secret));
}
