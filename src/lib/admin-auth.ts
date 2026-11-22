import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";

/**
 * Admin session handling for the PI back office.
 *
 * The admin area is protected by a passphrase held in the environment
 * (`ADMIN_PASSWORD`). A successful sign-in issues an HMAC-signed, http-only
 * cookie that carries only an expiry timestamp — the passphrase itself is
 * never written to the browser.
 */

const COOKIE_NAME = "oem_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.length > 0 ? value : null;
}

function getSessionSecret(): string | null {
  return process.env.ADMIN_SESSION_SECRET ?? getAdminPassword();
}

/** Sign the payload so the cookie cannot be forged or its expiry extended. */
function sign(payload: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error(
      "ADMIN_SESSION_SECRET (or ADMIN_PASSWORD) must be set to sign admin sessions.",
    );
  }
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

/** Verify the passphrase submitted on the sign-in form. */
export function verifyAdminPassword(password: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  return constantTimeEquals(password, expected);
}

/**
 * True when admin sign-in is possible at all. The admin pages render an
 * explicit setup notice when this is false rather than silently failing.
 */
export function isAdminAuthConfigured(): boolean {
  return getAdminPassword() !== null && getSessionSecret() !== null;
}

export async function createAdminSession(): Promise<void> {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = String(expiresAt);
  const token = `${payload}.${sign(payload)}`;

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** True when the request carries a valid, unexpired admin session. */
export async function isAdminAuthenticated(): Promise<boolean> {
  // Session expiry is inherently request-time, and `Date.now()` cannot be
  // evaluated while prerendering. Wait for a real request before comparing
  // the clock.
  await connection();

  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  return constantTimeEquals(signature, sign(payload));
}
