import {
  hostPasscodeConfigured,
  hostPasscodeMatches,
  rejectCrossSite,
  setHostSession,
} from "@/lib/auth";
import { clip } from "@/lib/codes";
import { json, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return json({ configured: hostPasscodeConfigured() });
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  if (!hostPasscodeConfigured()) {
    return json({ error: "主办人后台还没配置口令，暂时锁着" }, 503);
  }
  const body = await readJson(request);
  if (!body) return json({ error: "口令格式不对" }, 400);
  const passcode = clip(body.passcode, 200);
  if (!hostPasscodeMatches(passcode)) {
    return json({ error: "口令不对，门还锁着" }, 401);
  }
  await setHostSession();
  return json({ ok: true });
}
