import { clearGuestSession, readGuestSession, rejectCrossSite } from "@/lib/auth";
import { json } from "@/lib/http";
import { findGuestById, getActiveEvent, getEventBundle, getGuestRsvp } from "@/lib/party";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readGuestSession();
  if (!session) return json({ error: "还没有拆开邀请函" }, 401);
  const guest = await findGuestById(session.guestId);
  if (!guest) return json({ error: "这枚钥匙已经失效了" }, 401);
  const active = await getActiveEvent();
  if (!active) {
    return json({
      guest: { name: guest.displayName, inviteCode: guest.inviteCode },
      event: null,
    });
  }
  const bundle = await getEventBundle(active.id);
  if (!bundle) return json({ error: "派对还在布置中" }, 404);
  const rsvp = await getGuestRsvp(active.id, guest.id);
  return json({
    guest: { name: guest.displayName, inviteCode: guest.inviteCode },
    event: bundle.event,
    slots: bundle.slots,
    drinks: bundle.drinks,
    games: bundle.games,
    rsvp,
  });
}

export async function DELETE(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  await clearGuestSession();
  return json({ ok: true });
}
