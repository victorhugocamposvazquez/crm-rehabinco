import { createAdminClient } from "@/lib/supabase/admin";
import { rollupAyerTodos } from "@/lib/actividad/rollup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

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
  const result = await rollupAyerTodos(admin);
  return Response.json({ ok: true, ...result });
}

export async function GET(request: Request) {
  return ejecutar(request);
}

export async function POST(request: Request) {
  return ejecutar(request);
}
