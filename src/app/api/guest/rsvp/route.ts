import { randomUUID } from "node:crypto";
import { readGuestSession, rejectCrossSite } from "@/lib/auth";
import { clip } from "@/lib/codes";
import { sql } from "@/lib/db";
import { json, readJson } from "@/lib/http";
import { findGuestById, getActiveEvent, getEventBundle } from "@/lib/party";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = new Set(["coming", "maybe", "no"]);

function idList(value: unknown, allowed: Set<string>): string[] | null {
  if (!Array.isArray(value)) return null;
  if (value.length > 40) return null;
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !allowed.has(item)) return null;
    if (!ids.includes(item)) ids.push(item);
  }
  return ids;
}

export async function PUT(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const session = await readGuestSession();
  if (!session) return json({ error: "还没有拆开邀请函" }, 401);
  const guest = await findGuestById(session.guestId);
  if (!guest) return json({ error: "这枚钥匙已经失效了" }, 401);
  const active = await getActiveEvent();
  if (!active) return json({ error: "派对还在布置中" }, 404);
  const bundle = await getEventBundle(active.id);
  if (!bundle) return json({ error: "派对还在布置中" }, 404);

  const body = await readJson(request);
  if (!body) return json({ error: "回复内容读不出来" }, 400);
  const status = clip(body.status, 12);
  if (!STATUSES.has(status)) return json({ error: "先选一下来不来呀" }, 400);

  const slotIds = idList(body.slotIds, new Set(bundle.slots.map((slot) => slot.id)));
  const drinkIds = idList(body.drinkIds, new Set(bundle.drinks.map((drink) => drink.id)));
  const gameIds = idList(body.gameIds, new Set(bundle.games.map((game) => game.id)));
  if (!slotIds || !drinkIds || !gameIds) return json({ error: "有选项已经更新，请刷新后再选" }, 400);

  const note = clip(body.note, 280);
  const customDrink = clip(body.customDrink, 40);
  const customGame = clip(body.customGame, 40);

  const existing = await sql<{ id: string }>(
    "select id from rsvps where event_id = $1 and guest_id = $2",
    [active.id, guest.id],
  );
  const rsvpId = existing[0]?.id ?? randomUUID();
  if (existing[0]) {
    await sql(
      "update rsvps set status = $1, note = $2, custom_drink = $3, custom_game = $4, updated_at = now() where id = $5 and guest_id = $6",
      [status, note, customDrink, customGame, rsvpId, guest.id],
    );
  } else {
    await sql(
      "insert into rsvps (id, event_id, guest_id, status, note, custom_drink, custom_game) values ($1, $2, $3, $4, $5, $6, $7)",
      [rsvpId, active.id, guest.id, status, note, customDrink, customGame],
    );
  }

  await sql("delete from rsvp_slots where rsvp_id = $1", [rsvpId]);
  await sql("delete from rsvp_drinks where rsvp_id = $1", [rsvpId]);
  await sql("delete from rsvp_games where rsvp_id = $1", [rsvpId]);
  for (const slotId of slotIds) {
    await sql("insert into rsvp_slots (rsvp_id, slot_id) values ($1, $2)", [rsvpId, slotId]);
  }
  for (const drinkId of drinkIds) {
    await sql("insert into rsvp_drinks (rsvp_id, drink_id) values ($1, $2)", [rsvpId, drinkId]);
  }
  for (const gameId of gameIds) {
    await sql("insert into rsvp_games (rsvp_id, game_id) values ($1, $2)", [rsvpId, gameId]);
  }

  return json({ ok: true });
}
