import { readGuestSession } from "@/lib/auth";
import { sql } from "@/lib/db";
import { json } from "@/lib/http";
import { findGuestById, getActiveEvent } from "@/lib/party";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readGuestSession();
  if (!session) return json({ error: "还没有拆开邀请函" }, 401);
  const guest = await findGuestById(session.guestId);
  if (!guest) return json({ error: "这枚钥匙已经失效了" }, 401);
  const active = await getActiveEvent();
  if (!active) return json({ error: "派对还在布置中" }, 404);

  const guests = await sql<{ count: string }>("select count(*)::text as count from guests");
  const responded = await sql<{ count: string }>(
    "select count(*)::text as count from rsvps where event_id = $1 and status <> ''",
    [active.id],
  );
  const slots = await sql<{ id: string; label: string; detail: string; votes: string }>(
    `select s.id, s.label, s.detail, count(r.id)::text as votes
     from event_slots s
     left join rsvp_slots rs on rs.slot_id = s.id
     left join rsvps r on r.id = rs.rsvp_id and r.event_id = $1 and r.status in ('coming', 'maybe')
     where s.event_id = $1
     group by s.id, s.label, s.detail, s.sort_order
     order by count(r.id) desc, s.sort_order asc`,
    [active.id],
  );
  const drinks = await sql<{ id: string; name_zh: string; name_en: string; votes: string }>(
    `select d.id, d.name_zh, d.name_en, count(r.id)::text as votes
     from event_drinks d
     left join rsvp_drinks rd on rd.drink_id = d.id
     left join rsvps r on r.id = rd.rsvp_id and r.event_id = $1 and r.status in ('coming', 'maybe')
     where d.event_id = $1
     group by d.id, d.name_zh, d.name_en, d.sort_order
     order by count(r.id) desc, d.sort_order asc`,
    [active.id],
  );
  const games = await sql<{ id: string; name_zh: string; name_en: string; votes: string }>(
    `select g.id, g.name_zh, g.name_en, count(r.id)::text as votes
     from event_games g
     left join rsvp_games rg on rg.game_id = g.id
     left join rsvps r on r.id = rg.rsvp_id and r.event_id = $1 and r.status in ('coming', 'maybe')
     where g.event_id = $1
     group by g.id, g.name_zh, g.name_en, g.sort_order
     order by count(r.id) desc, g.sort_order asc`,
    [active.id],
  );

  return json({
    guestCount: Number(guests[0]?.count ?? 0),
    respondedCount: Number(responded[0]?.count ?? 0),
    slots: slots.map((row) => ({
      id: row.id,
      label: row.label,
      detail: row.detail,
      votes: Number(row.votes),
    })),
    drinks: drinks.map((row) => ({
      id: row.id,
      nameZh: row.name_zh,
      nameEn: row.name_en,
      votes: Number(row.votes),
    })),
    games: games.map((row) => ({
      id: row.id,
      nameZh: row.name_zh,
      nameEn: row.name_en,
      votes: Number(row.votes),
    })),
  });
}
