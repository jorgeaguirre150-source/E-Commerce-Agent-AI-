/**
 * Minimal cookie-based password gate for /admin.
 *
 * Single-password auth (env var ADMIN_PASSWORD) is intentional: the admin
 * area is only for the CEO; full user auth would be over-engineered for v0.
 * Upgrade path: swap for NextAuth/Clerk when team grows.
 */

import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "pwt_admin";
const SECRET = process.env.ADMIN_PASSWORD ?? "";

function sign(value: string): string {
  return createHmac("sha256", SECRET || "no-secret-set").update(value).digest("hex");
}

export function buildSessionToken(): string {
  const stamp = Date.now().toString();
  return `${stamp}.${sign(stamp)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !SECRET) return false;
  const [stamp, sig] = token.split(".");
  if (!stamp || !sig) return false;
  const expected = sign(stamp);
  try {
    return timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}

export async function isAdminAuthed(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE_NAME)?.value);
}

export function adminCookieName(): string {
  return COOKIE_NAME;
}

export function verifyPassword(input: string): boolean {
  if (!SECRET) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(SECRET);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
