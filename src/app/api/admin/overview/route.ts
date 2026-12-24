import { requireHost } from "@/lib/admin";
import { sql } from "@/lib/db";
import { json } from "@/lib/http";
import { getActiveEvent, getEventBundle } from "@/lib/party";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireHost();
  if (denied) return denied;

  const url = new URL(request.url);
  const requested = url.searchParams.get("eventId")?.trim() ?? "";
  const events = await sql<{
    id: string;
    title: string;
    subtitle: string;
    is_active: boolean;
  }>("select id, title, subtitle, is_active from events order by created_at asc");

  const active = await getActiveEvent();
  const eventId = requested || active?.id || events[0]?.id || "";
  const bundle = eventId ? await getEventBundle(eventId) : null;

  const guests = await sql<{
    id: string;
    display_name: string;
    invite_code: string;
    is_demo: boolean;
    created_at: string;
  }>("select id, display_name, invite_code, is_demo, created_at from guests order by created_at asc, display_name asc");

  const rsvps = eventId
    ? await sql<{
        guest_id: string;
        status: string;
        note: string;
        custom_drink: string;
        custom_game: string;
        updated_at: string;
        id: string;
      }>(
        "select id, guest_id, status, note, custom_drink, custom_game, updated_at from rsvps where event_id = $1",
        [eventId],
      )
    : [];

  const rsvpIds = rsvps.map((row) => row.id);
  const slotLinks =
    rsvpIds.length === 0
      ? []
      : await sql<{ rsvp_id: string; slot_id: string }>(
          "select rsvp_id, slot_id from rsvp_slots where rsvp_id = any($1::text[])",
          [rsvpIds],
        );
  const drinkLinks =
    rsvpIds.length === 0
      ? []
      : await sql<{ rsvp_id: string; drink_id: string }>(
          "select rsvp_id, drink_id from rsvp_drinks where rsvp_id = any($1::text[])",
          [rsvpIds],
        );
  const gameLinks =
    rsvpIds.length === 0
      ? []
      : await sql<{ rsvp_id: string; game_id: string }>(
          "select rsvp_id, game_id from rsvp_games where rsvp_id = any($1::text[])",
          [rsvpIds],
        );

  const slotVotes = new Map<string, number>();
  const drinkVotes = new Map<string, number>();
  const gameVotes = new Map<string, number>();
  const counted = new Set(
    rsvps.filter((row) => row.status === "coming" || row.status === "maybe").map((row) => row.id),
  );
  for (const link of slotLinks) {
    if (!counted.has(link.rsvp_id)) continue;
    slotVotes.set(link.slot_id, (slotVotes.get(link.slot_id) ?? 0) + 1);
  }
  for (const link of drinkLinks) {
    if (!counted.has(link.rsvp_id)) continue;
    drinkVotes.set(link.drink_id, (drinkVotes.get(link.drink_id) ?? 0) + 1);
  }
  for (const link of gameLinks) {
    if (!counted.has(link.rsvp_id)) continue;
    gameVotes.set(link.game_id, (gameVotes.get(link.game_id) ?? 0) + 1);
  }

  const rsvpByGuest = new Map(rsvps.map((row) => [row.guest_id, row]));

  return json({
    events: events.map((row) => ({
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      isActive: row.is_active,
    })),
    event: bundle?.event ?? null,
    slots: (bundle?.slots ?? []).map((slot) => ({ ...slot, votes: slotVotes.get(slot.id) ?? 0 })),
    drinks: (bundle?.drinks ?? []).map((drink) => ({ ...drink, votes: drinkVotes.get(drink.id) ?? 0 })),
    games: (bundle?.games ?? []).map((game) => ({ ...game, votes: gameVotes.get(game.id) ?? 0 })),
    guests: guests.map((guest) => {
      const rsvp = rsvpByGuest.get(guest.id);
      return {
        id: guest.id,
        name: guest.display_name,
        inviteCode: guest.invite_code,
        isDemo: guest.is_demo,
        status: rsvp?.status ?? "",
        note: rsvp?.note ?? "",
        customDrink: rsvp?.custom_drink ?? "",
        customGame: rsvp?.custom_game ?? "",
        updatedAt: rsvp?.updated_at ?? null,
        slotIds: rsvp ? slotLinks.filter((link) => link.rsvp_id === rsvp.id).map((link) => link.slot_id) : [],
        drinkIds: rsvp ? drinkLinks.filter((link) => link.rsvp_id === rsvp.id).map((link) => link.drink_id) : [],
        gameIds: rsvp ? gameLinks.filter((link) => link.rsvp_id === rsvp.id).map((link) => link.game_id) : [],
      };
    }),
    summary: {
      guestCount: guests.length,
      respondedCount: rsvps.filter((row) => row.status !== "").length,
      comingCount: rsvps.filter((row) => row.status === "coming").length,
      maybeCount: rsvps.filter((row) => row.status === "maybe").length,
      noCount: rsvps.filter((row) => row.status === "no").length,
    },
  });
}
