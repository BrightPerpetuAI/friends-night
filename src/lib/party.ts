import "server-only";
import { sql } from "@/lib/db";

export type Slot = { id: string; label: string; detail: string; startsAt: string | null; sortOrder: number };
export type Drink = {
  id: string;
  nameZh: string;
  nameEn: string;
  blurb: string;
  art: string;
  sortOrder: number;
};
export type Game = Drink;
export type EventInfo = {
  id: string;
  title: string;
  subtitle: string;
  themeLine: string;
  locationHint: string;
  dressHint: string;
  hostNote: string;
  isActive: boolean;
};
export type GuestRsvp = {
  status: string;
  note: string;
  customDrink: string;
  customGame: string;
  slotIds: string[];
  drinkIds: string[];
  gameIds: string[];
  updatedAt: string | null;
};

type EventRow = {
  id: string;
  title: string;
  subtitle: string;
  theme_line: string;
  location_hint: string;
  dress_hint: string;
  host_note: string;
  is_active: boolean;
};

function mapEvent(row: EventRow): EventInfo {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    themeLine: row.theme_line,
    locationHint: row.location_hint,
    dressHint: row.dress_hint,
    hostNote: row.host_note,
    isActive: row.is_active,
  };
}

export async function getActiveEvent(): Promise<EventInfo | null> {
  const rows = await sql<EventRow>(
    "select id, title, subtitle, theme_line, location_hint, dress_hint, host_note, is_active from events where is_active = true order by created_at asc limit 1",
  );
  return rows[0] ? mapEvent(rows[0]) : null;
}

export async function getEventBundle(eventId: string): Promise<{
  event: EventInfo;
  slots: Slot[];
  drinks: Drink[];
  games: Game[];
} | null> {
  const events = await sql<EventRow>(
    "select id, title, subtitle, theme_line, location_hint, dress_hint, host_note, is_active from events where id = $1",
    [eventId],
  );
  if (!events[0]) return null;
  const slots = await sql<{
    id: string;
    label: string;
    detail: string;
    starts_at: string | null;
    sort_order: number;
  }>(
    "select id, label, detail, starts_at, sort_order from event_slots where event_id = $1 order by sort_order asc, label asc",
    [eventId],
  );
  const drinks = await sql<{
    id: string;
    name_zh: string;
    name_en: string;
    blurb: string;
    art: string;
    sort_order: number;
  }>(
    "select id, name_zh, name_en, blurb, art, sort_order from event_drinks where event_id = $1 order by sort_order asc",
    [eventId],
  );
  const games = await sql<{
    id: string;
    name_zh: string;
    name_en: string;
    blurb: string;
    art: string;
    sort_order: number;
  }>(
    "select id, name_zh, name_en, blurb, art, sort_order from event_games where event_id = $1 order by sort_order asc",
    [eventId],
  );
  return {
    event: mapEvent(events[0]),
    slots: slots.map((row) => ({
      id: row.id,
      label: row.label,
      detail: row.detail,
      startsAt: row.starts_at,
      sortOrder: row.sort_order,
    })),
    drinks: drinks.map((row) => ({
      id: row.id,
      nameZh: row.name_zh,
      nameEn: row.name_en,
      blurb: row.blurb,
      art: row.art,
      sortOrder: row.sort_order,
    })),
    games: games.map((row) => ({
      id: row.id,
      nameZh: row.name_zh,
      nameEn: row.name_en,
      blurb: row.blurb,
      art: row.art,
      sortOrder: row.sort_order,
    })),
  };
}

export async function getGuestRsvp(eventId: string, guestId: string): Promise<GuestRsvp> {
  const rows = await sql<{
    id: string;
    status: string;
    note: string;
    custom_drink: string;
    custom_game: string;
    updated_at: string;
  }>(
    "select id, status, note, custom_drink, custom_game, updated_at from rsvps where event_id = $1 and guest_id = $2",
    [eventId, guestId],
  );
  if (!rows[0]) {
    return {
      status: "",
      note: "",
      customDrink: "",
      customGame: "",
      slotIds: [],
      drinkIds: [],
      gameIds: [],
      updatedAt: null,
    };
  }
  const rsvpId = rows[0].id;
  const slotIds = await sql<{ slot_id: string }>("select slot_id from rsvp_slots where rsvp_id = $1", [rsvpId]);
  const drinkIds = await sql<{ drink_id: string }>("select drink_id from rsvp_drinks where rsvp_id = $1", [rsvpId]);
  const gameIds = await sql<{ game_id: string }>("select game_id from rsvp_games where rsvp_id = $1", [rsvpId]);
  return {
    status: rows[0].status,
    note: rows[0].note,
    customDrink: rows[0].custom_drink,
    customGame: rows[0].custom_game,
    slotIds: slotIds.map((row) => row.slot_id),
    drinkIds: drinkIds.map((row) => row.drink_id),
    gameIds: gameIds.map((row) => row.game_id),
    updatedAt: rows[0].updated_at,
  };
}

export async function findGuestByCode(compactCode: string): Promise<{
  id: string;
  displayName: string;
  inviteCode: string;
} | null> {
  if (compactCode.length < 4 || compactCode.length > 32) return null;
  const rows = await sql<{ id: string; display_name: string; invite_code: string }>(
    "select id, display_name, invite_code from guests where upper(replace(invite_code, '-', '')) = $1",
    [compactCode],
  );
  if (!rows[0]) return null;
  return { id: rows[0].id, displayName: rows[0].display_name, inviteCode: rows[0].invite_code };
}

export async function findGuestById(guestId: string): Promise<{
  id: string;
  displayName: string;
  inviteCode: string;
} | null> {
  const rows = await sql<{ id: string; display_name: string; invite_code: string }>(
    "select id, display_name, invite_code from guests where id = $1",
    [guestId],
  );
  if (!rows[0]) return null;
  return { id: rows[0].id, displayName: rows[0].display_name, inviteCode: rows[0].invite_code };
}
