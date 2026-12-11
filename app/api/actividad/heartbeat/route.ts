import { createClient } from "@/lib/supabase/server";
import { debeAceptarHeartbeat, normalizarPath } from "@/lib/actividad/heartbeat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    path?: unknown;
    focused?: unknown;
    client?: unknown;
  } | null;

  const path = normalizarPath(body?.path);
  const focused = body?.focused !== false;
  const client = body?.client === "pwa" ? "pwa" : "web";

  const { data: ultimo } = await supabase
    .from("crm_uso_heartbeat")
    .select("at")
    .eq("user_id", user.id)
    .order("at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!debeAceptarHeartbeat(ultimo?.at ?? null)) {
    return Response.json({ ok: true, skipped: true });
  }

  const { error } = await supabase.from("crm_uso_heartbeat").insert({
    user_id: user.id,
    path,
    focused,
    client,
  });
  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
