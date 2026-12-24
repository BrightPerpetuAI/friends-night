import "server-only";
import { readHostSession } from "@/lib/auth";
import { json } from "@/lib/http";

export async function requireHost(): Promise<Response | null> {
  const session = await readHostSession();
  if (!session) return json({ error: "请先输入主办人口令" }, 401);
  return null;
}

export async function rejectUnsupportedAdminMethod(): Promise<Response> {
  const denied = await requireHost();
  if (denied) return denied;
  return json({ error: "不支持这个操作" }, 405);
}
