/* eslint-disable @typescript-eslint/no-explicit-any */
import { diasEnRango, rangoPeriodo, type RangoPeriodo } from "./periodos";
import { contarAccionesUsuario, timelineAccionesDia, totalAcciones } from "./acciones";
import {
  extremaHeartbeats,
  minutosDesdeHeartbeats,
  remotoSinSesionReciente,
  sesionesDesdeHeartbeats,
  type HeartbeatFila,
} from "./heartbeat";
import {
  AVISO_PRIVACIDAD,
  CONTADORES_CERO,
  type AlertaActividad,
  type EventoTimeline,
  type InformeTrabajo,
  type PeriodoActividad,
  type ResumenJornada,
  type ResumenSesion,
} from "./tipos";
import { esFinDeSemana, fechaMadrid, kpisMes, modalidadDia } from "@/lib/time/calendar";
import { etiquetaPunch, punchesActivos, replayDia } from "@/lib/time/replay";
import { mapPunch } from "@/lib/time/server";
import type { Punch } from "@/lib/time/types";
import { nombrePerfilVisible } from "./nombre-perfil";

const ORDINARY_DAY_MS = 8 * 60 * 60 * 1000;

function finDiaIso(ymd: string, nowIso: string, hoy: string): string {
  if (ymd === hoy) return nowIso;
  return rangoPeriodo("dia", ymd, hoy).hastaIsoExcl;
}

export function resumenJornadaDePunches(
  punches: Punch[],
  rango: RangoPeriodo,
  festivos: Set<string>,
  nowIso: string
): ResumenJornada {
  const hoy = fechaMadrid(nowIso);
  const byDay = new Map<string, Punch[]>();
  for (const p of punchesActivos(punches)) {
    const day = fechaMadrid(p.at);
    if (day < rango.desde || day > rango.hasta) continue;
    const list = byDay.get(day) ?? [];
    list.push(p);
    byDay.set(day, list);
  }

  let efectivasMs = 0;
  let pausaMs = 0;
  let remoteDays = 0;
  let officeDays = 0;
  let daysWithWork = 0;
  const missingOutDays: string[] = [];
  const overNineDays: string[] = [];

  for (const day of diasEnRango(rango.desde, rango.hasta > hoy ? hoy : rango.hasta)) {
    const list = byDay.get(day) ?? [];
    if (list.length === 0) continue;
    const end = finDiaIso(day, nowIso, hoy);
    const replay = replayDia(list, end);
    efectivasMs += replay.effectiveMs;
    pausaMs += replay.pauseMs;
    daysWithWork += 1;
    const modo = modalidadDia(list);
    if (modo === "remote") remoteDays += 1;
    else officeDays += 1;
    if (replay.missingOut && day < hoy) missingOutDays.push(day);
    if (replay.overNineHours) overNineDays.push(day);
  }

  const hastaKpi = rango.hasta > hoy ? hoy : rango.hasta;
  const laborables = diasEnRango(rango.desde, hastaKpi).filter(
    (d) => !esFinDeSemana(d) && !festivos.has(d)
  );
  let previstasMs = laborables.length * ORDINARY_DAY_MS;
  if (rango.periodo === "mes") {
    const kpis = kpisMes(punches, rango.desde.slice(0, 7), hastaKpi, festivos, nowIso);
    previstasMs = kpis.previstasMs;
  }

  return {
    efectivasMs,
    pausaMs,
    previstasMs,
    remoteDays,
    daysWithWork,
    officeDays,
    missingOutDays,
    overNineDays,
  };
}

export function resumenSesionDeHeartbeats(beats: HeartbeatFila[]): ResumenSesion {
  const { primeraAt, ultimaAt } = extremaHeartbeats(beats);
  return {
    minutosActivos: minutosDesdeHeartbeats(beats),
    primeraAt,
    ultimaAt,
    sesiones: sesionesDesdeHeartbeats(beats),
    heartbeats: beats.length,
  };
}

export function alertasInforme(input: {
  jornada: ResumenJornada;
  sesion: ResumenSesion;
  totalAcciones: number;
  accionesCrmSinFichaje: number;
  beats: HeartbeatFila[];
  punchesHoy: Punch[];
  nowIso: string;
  esDia: boolean;
}): AlertaActividad[] {
  const out: AlertaActividad[] = [];
  for (const d of input.jornada.missingOutDays) {
    out.push({ codigo: "sin_salida", mensaje: `Sin salida registrada el ${d}.` });
  }
  for (const d of input.jornada.overNineDays) {
    out.push({ codigo: "mas_de_9h", mensaje: `Más de 9 h efectivas el ${d}.` });
  }
  if (input.esDia && input.jornada.daysWithWork > 0 && input.accionesCrmSinFichaje === 0 && input.sesion.minutosActivos < 5) {
    out.push({
      codigo: "fichado_sin_acciones",
      mensaje: "Hay jornada fichada pero casi no hay uso del CRM en el periodo.",
    });
  }
  if (input.esDia) {
    const replay = replayDia(input.punchesHoy, input.nowIso);
    const remoto = modalidadDia(input.punchesHoy) === "remote";
    if (replay.phase === "working" && remoto && remotoSinSesionReciente(input.beats, input.nowIso)) {
      out.push({
        codigo: "remoto_sin_sesion",
        mensaje: "Fichado en teletrabajo sin señal reciente de sesión en el CRM (>30 min).",
      });
    }
  }
  return out;
}

function timelineFichaje(punches: Punch[]): EventoTimeline[] {
  return punchesActivos(punches).map((p) => ({
    at: p.at,
    tipo: "fichaje" as const,
    etiqueta: etiquetaPunch(p.type),
    detalle: p.mode === "remote" ? "Teletrabajo" : "Oficina",
  }));
}

function timelineSesion(beats: HeartbeatFila[]): EventoTimeline[] {
  if (beats.length === 0) return [];
  const orden = [...beats].sort((a, b) => a.at.localeCompare(b.at));
  const out: EventoTimeline[] = [
    { at: orden[0]!.at, tipo: "sesion", etiqueta: "Primera señal CRM", detalle: orden[0]!.path },
  ];
  if (orden.length > 1) {
    const last = orden[orden.length - 1]!;
    out.push({ at: last.at, tipo: "sesion", etiqueta: "Última señal CRM", detalle: last.path });
  }
  return out;
}

const PUNCH_COLS =
  "id, user_id, type, at, client_at, mode, work_center_id, lat, lng, accuracy, source, client_id, superseded_by, sequence_ok";

export async function construirInforme(input: {
  db: any;
  userId: string;
  nombre: string;
  role: string;
  periodo: PeriodoActividad;
  ancla: string;
  nowIso?: string;
}): Promise<InformeTrabajo> {
  const nowIso = input.nowIso ?? new Date().toISOString();
  const rango = rangoPeriodo(input.periodo, input.ancla, fechaMadrid(nowIso));
  const hoy = fechaMadrid(nowIso);

  const [punchesRes, festivosRes, beatsRes, acciones, crm] = await Promise.all([
    input.db
      .from("fichaje_punches")
      .select(PUNCH_COLS)
      .eq("user_id", input.userId)
      .gte("at", rango.desdeIso)
      .lt("at", rango.hastaIsoExcl)
      .order("at", { ascending: true }),
    input.db.from("fichaje_festivos").select("fecha"),
    input.db
      .from("crm_uso_heartbeat")
      .select("at, focused, path")
      .eq("user_id", input.userId)
      .gte("at", rango.desdeIso)
      .lt("at", rango.hastaIsoExcl)
      .order("at", { ascending: true }),
    contarAccionesUsuario(input.db, input.userId, rango.desdeIso, rango.hastaIsoExcl),
    timelineAccionesDia(input.db, input.userId, rango.desdeIso, rango.hastaIsoExcl),
  ]);

  const punches = ((punchesRes.data ?? []) as Record<string, unknown>[]).map(mapPunch);
  const festivos = new Set(((festivosRes.data ?? []) as Array<{ fecha: string }>).map((f) => String(f.fecha)));
  const beats = (beatsRes.data ?? []) as HeartbeatFila[];

  const jornada = resumenJornadaDePunches(punches, rango, festivos, nowIso);
  const sesion = resumenSesionDeHeartbeats(beats);
  const total = totalAcciones(acciones);

  const punchesHoy = punches.filter((p) => fechaMadrid(p.at) === hoy);
  const alertas = alertasInforme({
    jornada,
    sesion,
    totalAcciones: total,
    accionesCrmSinFichaje: Math.max(0, total - (acciones.fichajes ?? 0)),
    beats,
    punchesHoy,
    nowIso,
    esDia: rango.periodo === "dia",
  });

  const timeline: EventoTimeline[] = [...timelineFichaje(punches), ...timelineSesion(beats), ...crm].sort((a, b) =>
    b.at.localeCompare(a.at)
  );

  return {
    userId: input.userId,
    nombre: input.nombre,
    role: input.role,
    periodo: rango.periodo,
    desde: rango.desde,
    hasta: rango.hasta,
    jornada,
    sesion,
    acciones: acciones ?? CONTADORES_CERO,
    totalAcciones: total,
    alertas,
    timeline,
    avisoPrivacidad: AVISO_PRIVACIDAD,
  };
}

function groupByUserId<T extends { user_id?: string }>(rows: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const id = String(row.user_id ?? "");
    if (!id) continue;
    const list = map.get(id) ?? [];
    list.push(row);
    map.set(id, list);
  }
  return map;
}

async function totalesAccionesEquipo(
  db: any,
  userIds: string[],
  desdeIso: string,
  hastaIsoExcl: string
): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (userIds.length === 0) return out;
  try {
    const { data, error } = await db.rpc("crm_actividad_totales", {
      p_uids: userIds,
      p_desde: desdeIso,
      p_hasta: hastaIsoExcl,
    });
    if (!error && Array.isArray(data)) {
      for (const row of data as Array<{ user_id?: string; total?: number | string }>) {
        out.set(String(row.user_id), Number(row.total) || 0);
      }
      return out;
    }
  } catch {
    /* fallback abajo */
  }
  // Fallback: conteo ligero en paralelo (sin timeline ni desglose)
  await Promise.all(
    userIds.map(async (id) => {
      const acciones = await contarAccionesUsuario(db, id, desdeIso, hastaIsoExcl);
      out.set(id, totalAcciones(acciones));
    })
  );
  return out;
}

export async function construirEquipo(input: {
  db: any;
  periodo: PeriodoActividad;
  ancla: string;
  nowIso?: string;
}): Promise<
  Array<{
    userId: string;
    nombre: string;
    role: string;
    color: string;
    efectivasMs: number;
    minutosCrm: number;
    remoteDays: number;
    daysWithWork: number;
    totalAcciones: number;
    alertas: number;
  }>
> {
  const nowIso = input.nowIso ?? new Date().toISOString();
  const hoy = fechaMadrid(nowIso);
  const rango = rangoPeriodo(input.periodo, input.ancla, hoy);

  const { data: perfiles } = await input.db
    .from("profiles")
    .select("id, nombre_completo, email, role, color, activo")
    .eq("activo", true)
    .order("nombre_completo", { ascending: true });

  const lista = (perfiles ?? []) as Array<{
    id: string;
    nombre_completo: string | null;
    email: string | null;
    role: string | null;
    color: string | null;
  }>;
  const userIds = lista.map((p) => String(p.id));

  const [festivosRes, punchesRes, beatsRes, totales] = await Promise.all([
    input.db.from("fichaje_festivos").select("fecha"),
    userIds.length
      ? input.db
          .from("fichaje_punches")
          .select(PUNCH_COLS)
          .in("user_id", userIds)
          .gte("at", rango.desdeIso)
          .lt("at", rango.hastaIsoExcl)
          .order("at", { ascending: true })
      : Promise.resolve({ data: [] }),
    userIds.length
      ? input.db
          .from("crm_uso_heartbeat")
          .select("user_id, at, focused, path")
          .in("user_id", userIds)
          .gte("at", rango.desdeIso)
          .lt("at", rango.hastaIsoExcl)
          .order("at", { ascending: true })
      : Promise.resolve({ data: [] }),
    totalesAccionesEquipo(input.db, userIds, rango.desdeIso, rango.hastaIsoExcl),
  ]);

  const festivos = new Set(((festivosRes.data ?? []) as Array<{ fecha: string }>).map((f) => String(f.fecha)));
  const punchesByUser = groupByUserId((punchesRes.data ?? []) as Array<Record<string, unknown>>);
  const beatsByUser = groupByUserId(
    (beatsRes.data ?? []) as Array<{ user_id: string; at: string; focused: boolean; path: string }>
  );

  const filas = lista.map((p) => {
    const userId = String(p.id);
    const punches = (punchesByUser.get(userId) ?? []).map(mapPunch);
    const beats = (beatsByUser.get(userId) ?? []).map((b) => ({
      at: b.at,
      focused: Boolean(b.focused),
      path: b.path ?? "/",
    })) as HeartbeatFila[];
    const jornada = resumenJornadaDePunches(punches, rango, festivos, nowIso);
    const sesion = resumenSesionDeHeartbeats(beats);
    const total = totales.get(userId) ?? 0;
    const punchesHoy = punches.filter((punch) => fechaMadrid(punch.at) === hoy);
    const alertas = alertasInforme({
      jornada,
      sesion,
      totalAcciones: total,
      accionesCrmSinFichaje: total,
      beats,
      punchesHoy,
      nowIso,
      esDia: rango.periodo === "dia",
    });
    return {
      userId,
      nombre: nombrePerfilVisible({
        nombre_completo: p.nombre_completo,
        email: p.email,
      }),
      role: String(p.role ?? ""),
      color: String(p.color ?? "#64748b"),
      efectivasMs: jornada.efectivasMs,
      minutosCrm: sesion.minutosActivos,
      remoteDays: jornada.remoteDays,
      daysWithWork: jornada.daysWithWork,
      totalAcciones: total,
      alertas: alertas.length,
    };
  });

  return filas.sort(
    (a, b) =>
      b.efectivasMs - a.efectivasMs ||
      b.minutosCrm - a.minutosCrm ||
      a.nombre.localeCompare(b.nombre, "es")
  );
}
