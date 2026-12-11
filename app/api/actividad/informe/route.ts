import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { actividadAccesoDeSesion } from "@/lib/actividad/acceso-servidor";
import { construirInforme } from "@/lib/actividad/informe";
import { parsePeriodoActividad, ymdMadrid } from "@/lib/actividad/periodos";
import { csvInforme } from "@/lib/actividad/export";
import { nombrePerfilVisible } from "@/lib/actividad/nombre-perfil";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const sesion = await actividadAccesoDeSesion();
  if (!sesion.userId) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });
  if (!sesion.puedePropia) {
    return Response.json({ ok: false, error: "No tienes acceso a informes de actividad." }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: perfil } = await supabase
    .from("profiles")
    .select("id, role, nombre_completo, email, color")
    .eq("id", sesion.userId)
    .maybeSingle();

  const url = new URL(request.url);
  const periodo = parsePeriodoActividad(url.searchParams.get("periodo"));
  const ancla = url.searchParams.get("fecha") || url.searchParams.get("ancla") || ymdMadrid();
  const pedido = url.searchParams.get("userId");
  const formato = url.searchParams.get("format");

  let userId = sesion.userId;
  let nombre = nombrePerfilVisible({
    nombre_completo: perfil?.nombre_completo,
    email: perfil?.email,
  });
  let roleLabel = perfil?.role ?? sesion.role ?? "comercial";
  let color = (perfil as { color?: string } | null)?.color ?? "#3A6A82";
  let propio = true;

  if (pedido && pedido !== sesion.userId) {
    if (!sesion.puedeEquipo) {
      return Response.json({ ok: false, error: "No puedes ver la actividad de otros perfiles." }, { status: 403 });
    }
    userId = pedido;
    propio = false;
  }

  let db = supabase;
  try {
    db = createAdminClient() as unknown as typeof supabase;
  } catch {
    db = supabase;
  }

  if (!propio) {
    const { data: otro } = await db
      .from("profiles")
      .select("id, nombre_completo, email, role, color")
      .eq("id", userId)
      .maybeSingle();
    if (!otro) return Response.json({ ok: false, error: "No encuentro ese perfil." }, { status: 404 });
    nombre = nombrePerfilVisible({
      nombre_completo: otro.nombre_completo,
      email: otro.email,
    });
    roleLabel = otro.role;
    color = otro.color ?? "#3A6A82";
  }

  const informe = await construirInforme({
    db,
    userId,
    nombre,
    role: String(roleLabel),
    periodo,
    ancla,
  });

  const payload = {
    ...informe,
    color,
    propio,
    etiquetaPerfil: propio ? `Tu perfil · ${nombre}` : `Perfil de ${nombre}`,
  };

  if (formato === "csv") {
    const csv = csvInforme(informe);
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="actividad-${informe.desde}-${periodo}.csv"`,
      },
    });
  }

  return Response.json({ ok: true, informe: payload });
}
