import { createClient } from "@/lib/supabase/server";
import { normalizarPath } from "@/lib/actividad/heartbeat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIPOS = new Set([
  "formulario",
  "guardado",
  "api_write",
  "navegacion",
  "click",
  "busqueda",
  "otro",
]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    tipo?: unknown;
    path?: unknown;
    detalle?: unknown;
    meta?: unknown;
  } | null;

  const tipoRaw = typeof body?.tipo === "string" ? body.tipo.trim().slice(0, 40) : "";
  const tipo = TIPOS.has(tipoRaw) ? tipoRaw : "otro";
  const path = normalizarPath(body?.path);
  const detalle =
    typeof body?.detalle === "string" ? body.detalle.trim().slice(0, 240) || null : null;
  const meta =
    body?.meta && typeof body.meta === "object" && !Array.isArray(body.meta)
      ? (body.meta as Record<string, unknown>)
      : {};

  // Anti-spam: no más de 1 evento idéntico cada 3 s
  const { data: ultimo } = await supabase
    .from("crm_uso_evento")
    .select("at, tipo, path, detalle")
    .eq("user_id", user.id)
    .eq("tipo", tipo)
    .eq("path", path)
    .order("at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (ultimo?.at && Date.now() - new Date(ultimo.at).getTime() < 3000 && (ultimo.detalle ?? null) === detalle) {
    return Response.json({ ok: true, skipped: true });
  }

  const { error } = await supabase.from("crm_uso_evento").insert({
    user_id: user.id,
    tipo,
    path,
    detalle,
    meta,
  });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
