import {
  clearGuestSession,
  hostPasscodeConfigured,
  hostPasscodeMatches,
  rejectCrossSite,
  setHostSession,
} from "@/lib/auth";
import { clip } from "@/lib/codes";
import { json, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const attempts = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function tooMany(key: string): boolean {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  current.count += 1;
  return current.count > 8;
}

export async function GET() {
  return json({ configured: hostPasscodeConfigured() });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  if (tooMany(clientKey(request))) {
    return json({ error: "试得有点勤，先歇一会儿再开门吧" }, 429);
  }
  const body = await readJson(request);
  if (!body) return json({ error: "口令格式不对" }, 400);
  const passcode = clip(body.passcode, 200);
  if (!hostPasscodeMatches(passcode)) {
    return json({ error: "口令不对，门还锁着" }, 401);
  }
  await clearGuestSession();
  await setHostSession();
  return json({ ok: true });
}
