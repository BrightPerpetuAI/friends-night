import { rejectUnsupportedAdminMethod } from "@/lib/admin";
import { clearHostSession, rejectCrossSite } from "@/lib/auth";
import { json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return rejectUnsupportedAdminMethod();
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  await clearHostSession();
  return json({ ok: true });
}
