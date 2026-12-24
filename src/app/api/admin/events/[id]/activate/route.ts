import { rejectUnsupportedAdminMethod, requireHost } from "@/lib/admin";
import { rejectCrossSite } from "@/lib/auth";
import { sql } from "@/lib/db";
import { json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return rejectUnsupportedAdminMethod();
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const denied = await requireHost();
  if (denied) return denied;
  const { id } = await context.params;
  const events = await sql<{ id: string }>("select id from events where id = $1", [id]);
  if (!events[0]) return json({ error: "找不到这场派对" }, 404);
  await sql("update events set is_active = false where is_active = true");
  await sql("update events set is_active = true where id = $1", [id]);
  return json({ ok: true });
}
