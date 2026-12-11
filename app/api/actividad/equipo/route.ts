import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isAdmin, parseRole } from "@/lib/auth/roles";
import { construirEquipo } from "@/lib/actividad/informe";
import { parsePeriodoActividad, ymdMadrid } from "@/lib/actividad/periodos";
import { csvEquipo } from "@/lib/actividad/export";
import type { FilaEquipoActividad } from "@/lib/actividad/tipos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return Response.json({ ok: false, error: "No autenticado." }, { status: 401 });

  const { data: perfil } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!isAdmin(parseRole(perfil?.role))) {
    return Response.json({ ok: false, error: "Solo dirección." }, { status: 403 });
  }

  const url = new URL(request.url);
  const periodo = parsePeriodoActividad(url.searchParams.get("periodo"));
  const ancla = url.searchParams.get("fecha") || url.searchParams.get("ancla") || ymdMadrid();
  const formato = url.searchParams.get("format");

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
