/** Minutos activos y sesiones a partir de heartbeats de pestaña. */

export type HeartbeatFila = {
  at: string;
  focused: boolean;
  path?: string;
};

const GAP_MAX_MS = 2.5 * 60 * 1000;
const SESION_GAP_MS = 30 * 60 * 1000;
export const HEARTBEAT_THROTTLE_MS = 60_000;
export const PATH_MAX = 120;

export function normalizarPath(path: unknown): string {
  if (typeof path !== "string" || !path.trim()) return "/";
  const limpio = path.trim().split("?")[0]!.split("#")[0]!;
  if (!limpio.startsWith("/")) return "/";
  return limpio.slice(0, PATH_MAX);
}

export function minutosDesdeHeartbeats(beats: readonly HeartbeatFila[]): number {
  const focused = beats
    .filter((b) => b.focused)
    .map((b) => new Date(b.at).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);
  if (focused.length === 0) return 0;
  let ms = 60_000;
  for (let i = 1; i < focused.length; i += 1) {
    const gap = focused[i]! - focused[i - 1]!;
    ms += gap > 0 && gap <= GAP_MAX_MS ? gap : 60_000;
  }
  return Math.max(1, Math.round(ms / 60_000));
}

export function sesionesDesdeHeartbeats(beats: readonly HeartbeatFila[]): number {
  const tiempos = beats
    .map((b) => new Date(b.at).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);
  if (tiempos.length === 0) return 0;
  let n = 1;
  for (let i = 1; i < tiempos.length; i += 1) {
    if (tiempos[i]! - tiempos[i - 1]! > SESION_GAP_MS) n += 1;
  }
  return n;
}

export function extremaHeartbeats(beats: readonly HeartbeatFila[]): {
  primeraAt: string | null;
  ultimaAt: string | null;
} {
  if (beats.length === 0) return { primeraAt: null, ultimaAt: null };
  const orden = [...beats].sort((a, b) => a.at.localeCompare(b.at));
  return { primeraAt: orden[0]!.at, ultimaAt: orden[orden.length - 1]!.at };
}

/** true si el último heartbeat focused está demasiado lejos del instante de referencia. */
export function remotoSinSesionReciente(
  beats: readonly HeartbeatFila[],
  nowIso: string,
  umbralMs = 30 * 60 * 1000
): boolean {
  const focused = beats.filter((b) => b.focused).sort((a, b) => b.at.localeCompare(a.at));
  if (focused.length === 0) return true;
  const last = new Date(focused[0]!.at).getTime();
  const now = new Date(nowIso).getTime();
  return now - last > umbralMs;
}

export function debeAceptarHeartbeat(ultimoAt: string | null | undefined, ahoraMs = Date.now()): boolean {
  if (!ultimoAt) return true;
  const prev = new Date(ultimoAt).getTime();
  if (!Number.isFinite(prev)) return true;
  return ahoraMs - prev >= HEARTBEAT_THROTTLE_MS;
}
