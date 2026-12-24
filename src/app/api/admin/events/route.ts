import { randomUUID } from "node:crypto";
import { rejectUnsupportedAdminMethod, requireHost } from "@/lib/admin";
import { rejectCrossSite } from "@/lib/auth";
import { clip } from "@/lib/codes";
import { sql } from "@/lib/db";
import { json, readJson } from "@/lib/http";
import { getActiveEvent, getEventBundle } from "@/lib/party";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function nextWeekendSlots(): { label: string; detail: string; startsAt: string }[] {
  const slots: { label: string; detail: string; startsAt: string }[] = [];
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);
  while (slots.length < 4) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const day = cursor.getUTCDay();
    if (day !== 6 && day !== 0) continue;
    const month = cursor.getUTCMonth() + 1;
    const date = cursor.getUTCDate();
    if (day === 6) {
      slots.push({
        label: "周六夜晚",
        detail: `${month}月${date}日 · 19:00–深夜 · Sat night`,
        startsAt: new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), date, 11, 0, 0)).toISOString(),
      });
    } else {
      slots.push({
        label: "周日午后",
        detail: `${month}月${date}日 · 15:00–18:00 · Sun afternoon`,
        startsAt: new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), date, 7, 0, 0)).toISOString(),
      });
    }
  }
  return slots;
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
  if (!body) return json({ error: "派对信息读不出来" }, 400);
  const title = clip(body.title, 40) || "新的小聚会";
  const subtitle = clip(body.subtitle, 60);
  const themeLine = clip(body.themeLine, 40) || "喝酒 & 玩桌游";
  const id = randomUUID();

  await sql(
    `insert into events (id, title, subtitle, theme_line, location_hint, dress_hint, host_note, is_active)
     values ($1, $2, $3, $4, $5, $6, $7, false)`,
    [
      id,
      title,
      subtitle,
      themeLine,
      "地址稍后告诉大家",
      "舒服就好",
      "新的一场，还是熟悉的朋友。",
    ],
  );

  const active = await getActiveEvent();
  const source = active ? await getEventBundle(active.id) : null;
  const drinks = source?.drinks ?? [];
  const games = source?.games ?? [];
  for (const [index, drink] of drinks.entries()) {
    await sql(
      "insert into event_drinks (id, event_id, name_zh, name_en, blurb, art, sort_order) values ($1, $2, $3, $4, $5, $6, $7)",
      [randomUUID(), id, drink.nameZh, drink.nameEn, drink.blurb, drink.art, index + 1],
    );
  }
  for (const [index, game] of games.entries()) {
    await sql(
      "insert into event_games (id, event_id, name_zh, name_en, blurb, art, sort_order) values ($1, $2, $3, $4, $5, $6, $7)",
      [randomUUID(), id, game.nameZh, game.nameEn, game.blurb, game.art, index + 1],
    );
  }
  for (const [index, slot] of nextWeekendSlots().entries()) {
    await sql(
      "insert into event_slots (id, event_id, label, detail, starts_at, sort_order) values ($1, $2, $3, $4, $5, $6)",
      [randomUUID(), id, slot.label, slot.detail, slot.startsAt, index + 1],
    );
  }

  return json({ id });
}
