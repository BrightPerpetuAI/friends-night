import { randomUUID } from "node:crypto";
import { rejectUnsupportedAdminMethod, requireHost } from "@/lib/admin";
import { rejectCrossSite } from "@/lib/auth";
import { clip, generateInviteCode, normalizeInviteCode } from "@/lib/codes";
import { sql } from "@/lib/db";
import { json, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function uniqueCode(): Promise<string> {
  for (let i = 0; i < 12; i += 1) {
    const code = generateInviteCode();
    const compact = normalizeInviteCode(code);
    const existing = await sql<{ id: string }>(
      "select id from guests where upper(replace(invite_code, '-', '')) = $1",
      [compact],
    );
    if (!existing[0]) return code;
  }
  throw new Error("invite code exhausted");
}

export async function GET() {
  return rejectUnsupportedAdminMethod();
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const denied = await requireHost();
  if (denied) return denied;
  const body = await readJson(request);
  if (!body) return json({ error: "名单读不出来" }, 400);

  const names: string[] = [];
  if (typeof body.name === "string") names.push(clip(body.name, 40));
  if (Array.isArray(body.names)) {
    for (const item of body.names) {
      if (typeof item === "string") names.push(clip(item, 40));
    }
  }
  const cleaned = names.map((name) => name.trim()).filter(Boolean);
  if (cleaned.length === 0) return json({ error: "先写上朋友的名字" }, 400);
  if (cleaned.length > 40) return json({ error: "一次最多加 40 位朋友" }, 400);

  const created = [];
  for (const name of cleaned) {
    const id = randomUUID();
    const inviteCode = await uniqueCode();
    await sql(
      "insert into guests (id, display_name, invite_code, is_demo) values ($1, $2, $3, false)",
      [id, name, inviteCode],
    );
    created.push({ id, name, inviteCode, isDemo: false });
  }
  return json({ guests: created });
}
