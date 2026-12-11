import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { permisoDeSesion } from "@/lib/auth/permiso-servidor";
import { isAdmin, parseRole } from "@/lib/auth/roles";
import { construirInforme } from "@/lib/actividad/informe";
import { parsePeriodoActividad, ymdMadrid } from "@/lib/actividad/periodos";
import { csvInforme } from "@/lib/actividad/export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });

  const permitido = await permisoDeSesion("actividad");
  if (!permitido) {
    return Response.json({ ok: false, error: "No tienes acceso a Mi actividad." }, { status: 403 });
  }

  const { data: perfil } = await supabase
    .from("profiles")
    .select("id, role, nombre_completo")
    .eq("id", user.id)
    .maybeSingle();
  const role = parseRole(perfil?.role);
  const admin = isAdmin(role);

  const url = new URL(request.url);
  const periodo = parsePeriodoActividad(url.searchParams.get("periodo"));
  const ancla = url.searchParams.get("fecha") || url.searchParams.get("ancla") || ymdMadrid();
  const pedido = url.searchParams.get("userId");
  const formato = url.searchParams.get("format");

  let userId = user.id;
  let nombre = perfil?.nombre_completo ?? user.email ?? "Usuario";
  let roleLabel = perfil?.role ?? role;

  if (pedido && pedido !== user.id) {
    if (!admin) {
      return Response.json({ ok: false, error: "Solo dirección puede ver otros perfiles." }, { status: 403 });
    }
    userId = pedido;
  }

  let db = supabase;
  try {
    db = createAdminClient() as unknown as typeof supabase;
  } catch {
    db = supabase;
  }

  if (userId !== user.id) {
    const { data: otro } = await db
      .from("profiles")
      .select("id, nombre_completo, role")
      .eq("id", userId)
      .maybeSingle();
    if (!otro) return Response.json({ ok: false, error: "No encuentro ese perfil." }, { status: 404 });
    nombre = otro.nombre_completo ?? "Sin nombre";
    roleLabel = otro.role;
  }

  const informe = await construirInforme({
    db,
    userId,
    nombre,
    role: String(roleLabel),
    periodo,
    ancla,
  });

  if (formato === "csv") {
    const csv = csvInforme(informe);
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="actividad-${informe.desde}-${periodo}.csv"`,
      },
    });
  }

  return Response.json({ ok: true, informe });
}
