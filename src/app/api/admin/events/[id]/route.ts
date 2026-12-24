import { randomUUID } from "node:crypto";
import { rejectUnsupportedAdminMethod, requireHost } from "@/lib/admin";
import { rejectCrossSite } from "@/lib/auth";
import { clip } from "@/lib/codes";
import { sql } from "@/lib/db";
import { json, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SlotInput = { id?: string; label: string; detail: string; startsAt: string | null };
type ItemInput = { id?: string; nameZh: string; nameEn: string; blurb: string; art: string };

function parseSlots(value: unknown): SlotInput[] | null {
  if (!Array.isArray(value) || value.length > 20) return null;
  const slots: SlotInput[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const label = clip(row.label, 40);
    if (!label) return null;
    const startsAt = typeof row.startsAt === "string" && row.startsAt.trim() ? row.startsAt.trim().slice(0, 40) : null;
    slots.push({
      id: typeof row.id === "string" ? row.id.slice(0, 80) : undefined,
      label,
      detail: clip(row.detail, 80),
      startsAt,
    });
  }
  return slots;
}

function parseItems(value: unknown): ItemInput[] | null {
  if (!Array.isArray(value) || value.length > 30) return null;
  const items: ItemInput[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const nameZh = clip(row.nameZh, 40);
    if (!nameZh) return null;
    items.push({
      id: typeof row.id === "string" ? row.id.slice(0, 80) : undefined,
      nameZh,
      nameEn: clip(row.nameEn, 40),
      blurb: clip(row.blurb, 80),
      art: clip(row.art, 24) || "cocktail",
    });
  }
  return items;
}

async function syncSlots(eventId: string, slots: SlotInput[]) {
  const existing = await sql<{ id: string }>("select id from event_slots where event_id = $1", [eventId]);
  const keep = new Set<string>();
  for (const [index, slot] of slots.entries()) {
    if (slot.id && existing.some((row) => row.id === slot.id)) {
      await sql(
        "update event_slots set label = $1, detail = $2, starts_at = $3, sort_order = $4 where id = $5 and event_id = $6",
        [slot.label, slot.detail, slot.startsAt, index + 1, slot.id, eventId],
      );
      keep.add(slot.id);
    } else {
      const id = randomUUID();
      await sql(
        "insert into event_slots (id, event_id, label, detail, starts_at, sort_order) values ($1, $2, $3, $4, $5, $6)",
        [id, eventId, slot.label, slot.detail, slot.startsAt, index + 1],
      );
      keep.add(id);
    }
  }
  for (const row of existing) {
    if (!keep.has(row.id)) {
      await sql("delete from event_slots where id = $1 and event_id = $2", [row.id, eventId]);
    }
  }
}

async function syncItems(
  table: "event_drinks" | "event_games",
  eventId: string,
  items: ItemInput[],
) {
  const existing = await sql<{ id: string }>(`select id from ${table} where event_id = $1`, [eventId]);
  const keep = new Set<string>();
  for (const [index, item] of items.entries()) {
    if (item.id && existing.some((row) => row.id === item.id)) {
      await sql(
        `update ${table} set name_zh = $1, name_en = $2, blurb = $3, art = $4, sort_order = $5 where id = $6 and event_id = $7`,
        [item.nameZh, item.nameEn, item.blurb, item.art, index + 1, item.id, eventId],
      );
      keep.add(item.id);
    } else {
      const id = randomUUID();
      await sql(
        `insert into ${table} (id, event_id, name_zh, name_en, blurb, art, sort_order) values ($1, $2, $3, $4, $5, $6, $7)`,
        [id, eventId, item.nameZh, item.nameEn, item.blurb, item.art, index + 1],
      );
      keep.add(id);
    }
  }
  for (const row of existing) {
    if (!keep.has(row.id)) {
      await sql(`delete from ${table} where id = $1 and event_id = $2`, [row.id, eventId]);
    }
  }
}

export async function GET() {
  return rejectUnsupportedAdminMethod();
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const denied = await requireHost();
  if (denied) return denied;
  const { id } = await context.params;
  const events = await sql<{ id: string }>("select id from events where id = $1", [id]);
  if (!events[0]) return json({ error: "找不到这场派对" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "派对信息读不出来" }, 400);

  const title = clip(body.title, 40);
  if (!title) return json({ error: "派对要有名字" }, 400);
  const slots = parseSlots(body.slots);
  const drinks = parseItems(body.drinks);
  const games = parseItems(body.games);
  if (!slots || !drinks || !games) return json({ error: "时段或菜单格式不对" }, 400);

  await sql(
    `update events set title = $1, subtitle = $2, theme_line = $3, location_hint = $4, dress_hint = $5, host_note = $6 where id = $7`,
    [
      title,
      clip(body.subtitle, 60),
      clip(body.themeLine, 40),
      clip(body.locationHint, 120),
      clip(body.dressHint, 120),
      clip(body.hostNote, 280),
      id,
    ],
  );
  await syncSlots(id, slots);
  await syncItems("event_drinks", id, drinks);
  await syncItems("event_games", id, games);
  return json({ ok: true });
}
