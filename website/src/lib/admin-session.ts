import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Sign-in for the /admin page: one secret token, kept in the ADMIN_TOKEN environment variable.
 * The cookie holds an expiry date signed with the token, never the token. Changing the token signs everyone out.
 */
const COOKIE = "autonex-admin";
const LIFETIME_S = 12 * 60 * 60;
const MIN_LENGTH = 32;

function secret(): string | null {
  const token = process.env.ADMIN_TOKEN?.trim();
  return token && token.length >= MIN_LENGTH ? token : null;
}

const digest = (value: string) => createHash("sha256").update(value).digest();
/** Compares without revealing, through its duration, how much was right. */
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const sign = (expires: string, key: string) => createHmac("sha256", key).update(`admin:${expires}`).digest("base64url");

export const isConfigured = () => secret() !== null;

export async function openSession(token: string): Promise<boolean> {
  const key = secret();
  if (!key || !same(token.trim(), key)) return false;
  const expires = String(Date.now() + LIFETIME_S * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: LIFETIME_S,
  });
  return true;
}

export async function closeSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** Call this at the top of every admin page and every admin action. */
export async function hasSession(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE)?.value;
  const key = secret();
  if (!value || !key) return false;
  const [expires, signature = ""] = value.split(".");
  return same(signature, sign(expires, key)) && Number(expires) > Date.now();
}
