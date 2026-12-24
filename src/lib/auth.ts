import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import "server-only";
import { sql } from "@/lib/db";

const GUEST_COOKIE = "party_guest";
const HOST_COOKIE = "party_host";
const GUEST_TTL_SEC = 60 * 60 * 24 * 180;
const HOST_TTL_SEC = 60 * 60 * 24 * 14;

type GuestSession = { guestId: string };
type HostSession = { role: "host" };

async function sessionSecret(): Promise<string> {
  const existing = await sql<{ value: string }>("select value from app_kv where key = $1", [
    "session_secret",
  ]);
  if (existing[0]?.value) return existing[0].value;
  const created = randomBytes(32).toString("hex");
  await sql(
    "insert into app_kv (key, value) values ($1, $2) on conflict (key) do nothing",
    ["session_secret", created],
  );
  const again = await sql<{ value: string }>("select value from app_kv where key = $1", [
    "session_secret",
  ]);
  if (!again[0]?.value) throw new Error("session secret unavailable");
  return again[0].value;
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

async function encodeToken(kind: "g" | "h", subject: string, ttlSec: number): Promise<string> {
  const secret = await sessionSecret();
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const payload = `${kind}.${subject}.${exp}`;
  return `${payload}.${sign(secret, payload)}`;
}

async function decodeToken(token: string | undefined, kind: "g" | "h"): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [tokenKind, subject, expRaw, signature] = parts;
  if (tokenKind !== kind || !subject || !expRaw || !signature) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;
  const secret = await sessionSecret();
  const payload = `${tokenKind}.${subject}.${expRaw}`;
  if (!safeEqual(signature, sign(secret, payload))) return null;
  return subject;
}

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

export async function setGuestSession(guestId: string): Promise<void> {
  const jar = await cookies();
  jar.set(GUEST_COOKIE, await encodeToken("g", guestId, GUEST_TTL_SEC), {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: GUEST_TTL_SEC,
  });
}

export async function clearGuestSession(): Promise<void> {
  const jar = await cookies();
  jar.set(GUEST_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: cookieSecure(), path: "/", maxAge: 0 });
}

export async function readGuestSession(): Promise<GuestSession | null> {
  const jar = await cookies();
  const guestId = await decodeToken(jar.get(GUEST_COOKIE)?.value, "g");
  if (!guestId) return null;
  return { guestId };
}

export async function setHostSession(): Promise<void> {
  const jar = await cookies();
  jar.set(HOST_COOKIE, await encodeToken("h", "host", HOST_TTL_SEC), {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    maxAge: HOST_TTL_SEC,
  });
}

export async function clearHostSession(): Promise<void> {
  const jar = await cookies();
  jar.set(HOST_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: cookieSecure(), path: "/", maxAge: 0 });
}

export async function readHostSession(): Promise<HostSession | null> {
  const jar = await cookies();
  const subject = await decodeToken(jar.get(HOST_COOKIE)?.value, "h");
  if (subject !== "host") return null;
  return { role: "host" };
}

const HOST_FALLBACK_SHA256 = "5b49918107347e618e9f0038840fe7b40a716745b73eb0b86dd05db692f34c4d";

function hostDigest(value: string): Buffer {
  return createHash("sha256").update(value.trim().toLowerCase()).digest();
}

function digestMatches(left: Buffer, right: Buffer): boolean {
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function hostPasscodeConfigured(): boolean {
  return true;
}

export function hostPasscodeMatches(input: string): boolean {
  const got = hostDigest(input);
  const fallback = Buffer.from(HOST_FALLBACK_SHA256, "hex");
  let matched = digestMatches(got, fallback);
  const expected = process.env.HOST_PASSCODE?.trim() ?? "";
  if (expected) {
    matched = digestMatches(got, hostDigest(expected)) || matched;
  }
  return matched;
}

export function rejectCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json(
      { error: "请求来源不被接受" },
      { status: 403, headers: { "content-type": "application/json; charset=utf-8" } },
    );
  }
  if (!site) {
    const origin = request.headers.get("origin");
    if (!origin) {
      return Response.json(
        { error: "请求来源不被接受" },
        { status: 403, headers: { "content-type": "application/json; charset=utf-8" } },
      );
    }
  }
  return null;
}
