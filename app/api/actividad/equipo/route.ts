import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { actividadAccesoDeSesion } from "@/lib/actividad/acceso-servidor";
import { construirEquipo } from "@/lib/actividad/informe";
import { parsePeriodoActividad, ymdMadrid } from "@/lib/actividad/periodos";
import { csvEquipo } from "@/lib/actividad/export";
import type { FilaEquipoActividad } from "@/lib/actividad/tipos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const sesion = await actividadAccesoDeSesion();
  if (!sesion.userId) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });
  if (!sesion.puedeEquipo) {
    return Response.json({ ok: false, error: "No tienes acceso a la actividad del equipo." }, { status: 403 });
  }

  const url = new URL(request.url);
  const periodo = parsePeriodoActividad(url.searchParams.get("periodo"));
  const ancla = url.searchParams.get("fecha") || url.searchParams.get("ancla") || ymdMadrid();
  const formato = url.searchParams.get("format");

  const supabase = await createClient();
  let db = supabase;
  try {
    db = createAdminClient() as unknown as typeof supabase;
  } catch {
    db = supabase;
  }

  const filas = (await construirEquipo({ db, periodo, ancla })) as FilaEquipoActividad[];

  if (formato === "csv") {
    return new Response(csvEquipo(filas), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="actividad-equipo-${periodo}.csv"`,
      },
    });
  }

  return Response.json({ ok: true, periodo, ancla, equipo: filas });
}
