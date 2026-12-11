import { fechaMadrid } from "@/lib/time/calendar";
import type { PeriodoActividad } from "./tipos";

const TZ = "Europe/Madrid";

/** YYYY-MM-DD en Madrid a partir de un instante. */
export function ymdMadrid(isoOrDate: string | Date = new Date()): string {
  const iso = typeof isoOrDate === "string" ? isoOrDate : isoOrDate.toISOString();
  return fechaMadrid(iso);
}

function partesYmd(ymd: string): { y: number; m: number; d: number } {
  const [y, m, d] = ymd.split("-").map(Number);
  return { y, m, d };
}

/** Mediodía UTC del YMD civil (evita bordes DST al calcular weekday). */
function mediodiaUtc(ymd: string): Date {
  const { y, m, d } = partesYmd(ymd);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

function weekdayMadrid(ymd: string): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" }).format(mediodiaUtc(ymd));
  const map: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return map[name] ?? 1;
}

function addDaysYmd(ymd: string, delta: number): string {
  const dt = mediodiaUtc(ymd);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return ymdMadrid(dt.toISOString());
}

export type RangoPeriodo = {
  periodo: PeriodoActividad;
  desde: string;
  hasta: string;
  /** Inicio inclusivo ISO para filtrar timestamptz. */
  desdeIso: string;
  /** Fin exclusivo ISO. */
  hastaIsoExcl: string;
};

/** Offset de Madrid ese día civil (GMT+1 / GMT+2). */
function offsetMadrid(ymd: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    timeZoneName: "longOffset",
  }).formatToParts(mediodiaUtc(ymd));
  const raw = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+01:00";
  const m = raw.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/i);
  if (!m) return "+01:00";
  return `${m[1]}${String(m[2]).padStart(2, "0")}:${m[3] ?? "00"}`;
}

function inicioDiaMadridIso(ymd: string): string {
  return `${ymd}T00:00:00${offsetMadrid(ymd)}`;
}

function inicioDiaSiguienteIso(ymd: string): string {
  const next = addDaysYmd(ymd, 1);
  return `${next}T00:00:00${offsetMadrid(next)}`;
}

/**
 * Resuelve el rango del informe.
 * `ancla` es un día (YYYY-MM-DD), o YYYY-MM para mes, o YYYY para año.
 */
export function rangoPeriodo(periodo: PeriodoActividad, ancla: string, hoy = ymdMadrid()): RangoPeriodo {
  if (periodo === "dia") {
    const dia = /^\d{4}-\d{2}-\d{2}$/.test(ancla) ? ancla : hoy;
    return {
      periodo,
      desde: dia,
      hasta: dia,
      desdeIso: inicioDiaMadridIso(dia),
      hastaIsoExcl: inicioDiaSiguienteIso(dia),
    };
  }

  if (periodo === "semana") {
    const dia = /^\d{4}-\d{2}-\d{2}$/.test(ancla) ? ancla : hoy;
    const dow = weekdayMadrid(dia);
    const lunes = addDaysYmd(dia, -(dow - 1));
    const domingo = addDaysYmd(lunes, 6);
    return {
      periodo,
      desde: lunes,
      hasta: domingo,
      desdeIso: inicioDiaMadridIso(lunes),
      hastaIsoExcl: inicioDiaSiguienteIso(domingo),
    };
  }

  if (periodo === "mes") {
    const mes = /^\d{4}-\d{2}$/.test(ancla) ? ancla : ancla.slice(0, 7);
    const [y, m] = mes.split("-").map(Number);
    const desde = `${y}-${String(m).padStart(2, "0")}-01`;
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const hasta = `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
    return {
      periodo,
      desde,
      hasta,
      desdeIso: inicioDiaMadridIso(desde),
      hastaIsoExcl: inicioDiaSiguienteIso(hasta),
    };
  }

  const anio = /^\d{4}$/.test(ancla) ? ancla : ancla.slice(0, 4);
  const desde = `${anio}-01-01`;
  const hasta = `${anio}-12-31`;
  return {
    periodo,
    desde,
    hasta,
    desdeIso: inicioDiaMadridIso(desde),
    hastaIsoExcl: inicioDiaSiguienteIso(hasta),
  };
}

export function diasEnRango(desde: string, hasta: string): string[] {
  const out: string[] = [];
  let cur = desde;
  while (cur <= hasta) {
    out.push(cur);
    cur = addDaysYmd(cur, 1);
  }
  return out;
}

export function parsePeriodoActividad(valor: string | null | undefined): PeriodoActividad {
  if (valor === "dia" || valor === "semana" || valor === "mes" || valor === "anio") return valor;
  return "dia";
}
