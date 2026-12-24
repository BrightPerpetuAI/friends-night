import "server-only";
import { readHostSession } from "@/lib/auth";
import { json } from "@/lib/http";

export async function requireHost(): Promise<Response | null> {
  const session = await readHostSession();
  if (!session) return json({ error: "请先输入主办人口令" }, 401);
  return null;
}
