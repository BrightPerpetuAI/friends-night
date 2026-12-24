import { rejectCrossSite, setGuestSession } from "@/lib/auth";
import { clip, normalizeInviteCode } from "@/lib/codes";
import { json, readJson } from "@/lib/http";
import { findGuestByCode } from "@/lib/party";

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
  return current.count > 30;
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  if (tooMany(clientKey(request))) {
    return json({ error: "试得有点勤，先歇一会儿再拆邀请函吧" }, 429);
  }
  const body = await readJson(request);
  if (!body) return json({ error: "邀请码格式不对" }, 400);
  const compact = normalizeInviteCode(clip(body.code, 40));
  const guest = await findGuestByCode(compact);
  if (!guest) {
    return json({ error: "这枚钥匙对不上哦，再看看邀请函？" }, 401);
  }
  await setGuestSession(guest.id);
  return json({ ok: true, name: guest.displayName });
}
