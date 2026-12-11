/* eslint-disable @typescript-eslint/no-explicit-any */
import { fechaMadrid, modalidadDia } from "@/lib/time/calendar";
import { mapPunch } from "@/lib/time/server";
import { punchesActivos, replayDia } from "@/lib/time/replay";
import { contarAccionesUsuario } from "./acciones";
import {
  extremaHeartbeats,
  minutosDesdeHeartbeats,
  sesionesDesdeHeartbeats,
  type HeartbeatFila,
} from "./heartbeat";
import { rangoPeriodo } from "./periodos";

/** Cierra o actualiza el rollup diario de un usuario. */
export async function upsertUsoDiario(db: any, userId: string, fecha: string, nowIso = new Date().toISOString()) {
  const rango = rangoPeriodo("dia", fecha, fechaMadrid(nowIso));
  const [punchesRes, beatsRes] = await Promise.all([
    db
      .from("fichaje_punches")
      .select(
        "id, user_id, type, at, client_at, mode, work_center_id, lat, lng, accuracy, source, client_id, superseded_by, sequence_ok"
      )
      .eq("user_id", userId)
      .gte("at", rango.desdeIso)
      .lt("at", rango.hastaIsoExcl),
    db
      .from("crm_uso_heartbeat")
      .select("at, focused, path")
      .eq("user_id", userId)
      .gte("at", rango.desdeIso)
      .lt("at", rango.hastaIsoExcl),
  ]);

  const punches = ((punchesRes.data ?? []) as Record<string, unknown>[]).map(mapPunch);
  const beats = (beatsRes.data ?? []) as HeartbeatFila[];
  const end = fecha === fechaMadrid(nowIso) ? nowIso : `${fecha}T23:59:59.999+02:00`;
  const replay = replayDia(punches, end);
  const { primeraAt, ultimaAt } = extremaHeartbeats(beats);
  const acciones = await contarAccionesUsuario(db, userId, rango.desdeIso, rango.hastaIsoExcl);
  const activos = punchesActivos(punches);
  const remote = activos.length ? modalidadDia(activos) === "remote" : null;

  const fila = {
    user_id: userId,
    fecha,
    minutos_activos: minutosDesdeHeartbeats(beats),
    primera_at: primeraAt,
    ultima_at: ultimaAt,
    sesiones: sesionesDesdeHeartbeats(beats),
    acciones,
    fichaje_ms: replay.effectiveMs,
    remote,
    updated_at: nowIso,
  };

  await db.from("crm_uso_diario").upsert(fila, { onConflict: "user_id,fecha" });
  return fila;
}

export async function rollupAyerTodos(db: any, nowIso = new Date().toISOString()) {
  const hoy = fechaMadrid(nowIso);
  const ayerDate = new Date(nowIso);
  ayerDate.setDate(ayerDate.getDate() - 1);
  const ayer = fechaMadrid(ayerDate.toISOString());
  if (ayer >= hoy) return { fecha: ayer, usuarios: 0 };

  const { data: perfiles } = await db.from("profiles").select("id").eq("activo", true);
  let n = 0;
  for (const p of perfiles ?? []) {
    await upsertUsoDiario(db, String(p.id), ayer, nowIso);
    n += 1;
  }
  return { fecha: ayer, usuarios: n };
}
