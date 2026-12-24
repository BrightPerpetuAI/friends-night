import { rejectUnsupportedAdminMethod, requireHost } from "@/lib/admin";
import { rejectCrossSite } from "@/lib/auth";
import { clip } from "@/lib/codes";
import { sql } from "@/lib/db";
import { json, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return rejectUnsupportedAdminMethod();
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const denied = await requireHost();
  if (denied) return denied;
  const { id } = await context.params;
  if (!id || id.length > 80) return json({ error: "找不到这位朋友" }, 404);
  const body = await readJson(request);
  if (!body) return json({ error: "名字读不出来" }, 400);
  const name = clip(body.name, 40);
  if (!name) return json({ error: "名字不能空着" }, 400);
  const updated = await sql<{ id: string }>(
    "update guests set display_name = $1 where id = $2 returning id",
    [name, id],
  );
  if (!updated[0]) return json({ error: "找不到这位朋友" }, 404);
  return json({ ok: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const denied = await requireHost();
  if (denied) return denied;
  const { id } = await context.params;
  if (!id || id.length > 80) return json({ error: "找不到这位朋友" }, 404);
  const deleted = await sql<{ id: string }>("delete from guests where id = $1 returning id", [id]);
  if (!deleted[0]) return json({ error: "找不到这位朋友" }, 404);
  return json({ ok: true });
}
