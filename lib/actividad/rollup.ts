/* eslint-disable @typescript-eslint/no-explicit-any */
import { fechaMadrid, modalidadDia } from "@/lib/time/calendar";
import { mapPunch } from "@/lib/time/server";
import { punchesActivos, replayDia } from "@/lib/time/replay";
import { contarAccionesUsuario, totalAcciones } from "./acciones";
import {
  extremaHeartbeats,
  minutosDesdeHeartbeats,
  sesionesDesdeHeartbeats,
  type HeartbeatFila,
} from "./heartbeat";
import { diasEnRango, rangoPeriodo } from "./periodos";
import type { Punch } from "@/lib/time/types";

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
  return guardarDia(db, userId, fecha, punches, beats, nowIso);
}

async function guardarDia(
  db: any,
  userId: string,
  fecha: string,
  punches: Punch[],
  beats: HeartbeatFila[],
  nowIso: string
) {
  const rango = rangoPeriodo("dia", fecha, fechaMadrid(nowIso));
  const end = fecha === fechaMadrid(nowIso) ? nowIso : new Date(rango.hastaIsoExcl).toISOString();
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

export type BackfillResultado = {
  desde: string;
  hasta: string;
  usuarios: number;
  dias: number;
  filas: number;
  omitidasVacias: number;
};

/**
 * Reconstruye `crm_uso_diario` con fichaje + acciones CRM históricas.
 * Prioriza días con fichaje (rápido). Los minutos de sesión solo existen
 * desde el heartbeat; en el pasado quedan a 0.
 */
export async function backfillUsoDiario(
  db: any,
  opts: { dias?: number; desde?: string; hasta?: string; nowIso?: string } = {}
): Promise<BackfillResultado> {
  const nowIso = opts.nowIso ?? new Date().toISOString();
  const hoy = fechaMadrid(nowIso);
  const ayerDate = new Date(nowIso);
  ayerDate.setDate(ayerDate.getDate() - 1);
  const ayer = fechaMadrid(ayerDate.toISOString());
  const hasta = opts.hasta && opts.hasta <= ayer ? opts.hasta : ayer;
  let desde = opts.desde;
  if (!desde) {
    const dias = Math.min(Math.max(opts.dias ?? 90, 1), 366);
    const ancla = new Date(`${hasta}T12:00:00+01:00`);
    ancla.setDate(ancla.getDate() - (dias - 1));
    desde = fechaMadrid(ancla.toISOString());
  }
  if (desde > hasta) {
    return { desde, hasta, usuarios: 0, dias: 0, filas: 0, omitidasVacias: 0 };
  }

  const dias = diasEnRango(desde, hasta);
  const rangoTodo = rangoPeriodo("dia", desde, hoy);
  // Ampliar hastaIso al fin del último día
  const rangoFin = rangoPeriodo("dia", hasta, hoy);

  const { data: perfiles } = await db.from("profiles").select("id").eq("activo", true);
  let filas = 0;
  let omitidasVacias = 0;

  for (const p of perfiles ?? []) {
    const userId = String(p.id);
    const [punchesRes, beatsRes] = await Promise.all([
      db
        .from("fichaje_punches")
        .select(
          "id, user_id, type, at, client_at, mode, work_center_id, lat, lng, accuracy, source, client_id, superseded_by, sequence_ok"
        )
        .eq("user_id", userId)
        .gte("at", rangoTodo.desdeIso)
        .lt("at", rangoFin.hastaIsoExcl)
        .order("at", { ascending: true }),
      db
        .from("crm_uso_heartbeat")
        .select("at, focused, path")
        .eq("user_id", userId)
        .gte("at", rangoTodo.desdeIso)
        .lt("at", rangoFin.hastaIsoExcl),
    ]);

    const punchesAll = ((punchesRes.data ?? []) as Record<string, unknown>[]).map(mapPunch);
    const beatsAll = (beatsRes.data ?? []) as HeartbeatFila[];
    const punchesByDay = new Map<string, Punch[]>();
    const beatsByDay = new Map<string, HeartbeatFila[]>();
    for (const punch of punchesAll) {
      const day = fechaMadrid(punch.at);
      const list = punchesByDay.get(day) ?? [];
      list.push(punch);
      punchesByDay.set(day, list);
    }
    for (const beat of beatsAll) {
      const day = fechaMadrid(beat.at);
      const list = beatsByDay.get(day) ?? [];
      list.push(beat);
      beatsByDay.set(day, list);
    }

    // Días con fichaje o heartbeat: siempre. Además muestreo de acciones en días laborables
    // sin fichaje sería muy caro; el informe en vivo ya consulta acciones por rango.
    const diasConSenal = new Set([...punchesByDay.keys(), ...beatsByDay.keys()]);
    for (const fecha of dias) {
      if (fecha >= hoy) continue;
      if (!diasConSenal.has(fecha)) {
        omitidasVacias += 1;
        continue;
      }
      const fila = await guardarDia(
        db,
        userId,
        fecha,
        punchesByDay.get(fecha) ?? [],
        beatsByDay.get(fecha) ?? [],
        nowIso
      );
      if (fila.fichaje_ms === 0 && fila.minutos_activos === 0 && totalAcciones(fila.acciones) === 0) {
        omitidasVacias += 1;
      } else {
        filas += 1;
      }
    }
  }

  return {
    desde,
    hasta,
    usuarios: (perfiles ?? []).length,
    dias: dias.length,
    filas,
    omitidasVacias,
  };
}
