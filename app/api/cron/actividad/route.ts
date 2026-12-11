import { createAdminClient } from "@/lib/supabase/admin";
import { backfillUsoDiario, rollupAyerTodos } from "@/lib/actividad/rollup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

function autorizado(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const auth = request.headers.get("authorization") ?? "";
  return auth === `Bearer ${secret}`;
}

async function ejecutar(request: Request): Promise<Response> {
  if (!autorizado(request)) {
    return Response.json({ ok: false, error: "No autorizado." }, { status: 401 });
  }
  const admin = createAdminClient();
  const url = new URL(request.url);
  const backfill = url.searchParams.get("backfill");
  const diasRaw = Number(url.searchParams.get("dias") || "90");
  const dias = Number.isFinite(diasRaw) ? Math.min(Math.max(Math.floor(diasRaw), 1), 366) : 90;

  if (backfill === "1" || backfill === "true") {
    const result = await backfillUsoDiario(admin, { dias });
    return Response.json({
      ok: true,
      modo: "backfill",
      aviso:
        "Se recuperan fichaje y acciones del CRM. Los minutos de sesión (pestaña) no existen antes del heartbeat.",
      ...result,
    });
  }

  const result = await rollupAyerTodos(admin);
  return Response.json({ ok: true, modo: "ayer", ...result });
}

export async function GET(request: Request) {
  return ejecutar(request);
}

export async function POST(request: Request) {
  return ejecutar(request);
}
