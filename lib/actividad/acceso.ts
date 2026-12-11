import type { Role } from "@/lib/auth/roles";

export type ActividadAcceso = "ninguno" | "propia" | "equipo";

export const ACTIVIDAD_ACCESO_LABELS: Record<ActividadAcceso, string> = {
  ninguno: "Nada",
  propia: "Solo la suya",
  equipo: "Todo el equipo",
};

export function parseActividadAcceso(raw: unknown): ActividadAcceso | null {
  if (raw === "ninguno" || raw === "propia" || raw === "equipo") return raw;
  return null;
}

/** Superadmin siempre ve el equipo; el resto respeta la columna del perfil. */
export function resolverActividadAcceso(
  role: Role | null | undefined,
  raw: unknown
): ActividadAcceso {
  if (role === "superadmin") return "equipo";
  return parseActividadAcceso(raw) ?? "propia";
}

export function puedeVerActividadPropia(acceso: ActividadAcceso): boolean {
  return acceso === "propia" || acceso === "equipo";
}

export function puedeVerActividadEquipo(acceso: ActividadAcceso): boolean {
  return acceso === "equipo";
}
