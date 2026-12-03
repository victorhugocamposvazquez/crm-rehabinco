import type { Role } from "@/lib/auth/roles";

export const CANALES_AVISO = [
  {
    id: "visitas",
    label: "Visitas",
    hint: "Citas de visita previstas para hoy.",
  },
  {
    id: "recordatorios",
    label: "Recordatorios",
    hint: "Recordatorios del calendario.",
  },
  {
    id: "agenda",
    label: "Agenda (eventos, llamadas, firmas)",
    hint: "Lo demás del calendario que no es visita ni recordatorio.",
  },
  {
    id: "tareas_hoy",
    label: "Tareas de hoy",
    hint: "Lo que vence hoy.",
  },
  {
    id: "tareas_vencidas",
    label: "Tareas vencidas",
    hint: "Lo que se quedó de días anteriores.",
  },
  {
    id: "menciones",
    label: "Menciones en tareas",
    hint: "Cuando alguien te nombra con @ en un comentario.",
  },
  {
    id: "partes",
    label: "Partes sin firmar",
    hint: "Actas pendientes de que el visitante firme.",
  },
  {
    id: "encargos",
    label: "Encargos de captación",
    hint: "Cuando te encargan un portal nuevo, en la app y en el push.",
  },
  {
    id: "soporte",
    label: "Soporte técnico",
    hint: "Respuestas y soluciones sobre tus consultas o incidencias.",
  },
  {
    id: "estudio",
    label: "Estudio",
    hint: "Cuando el editor de marketing pide revisión de un diseño.",
  },
] as const;

export type CanalAviso = (typeof CANALES_AVISO)[number]["id"] | "inmuebles";

const CANAL_ESTUDIO_MARKETING = {
  id: "estudio",
  label: "Diseños",
  hint: "Cuando se aprueba un diseño o hay que rectificarlo.",
} as const;

const CANAL_INMUEBLE_MARKETING = {
  id: "inmuebles" as const,
  label: "Inmuebles nuevos",
  hint: "Cuando se sube un inmueble publicable en redes.",
};

/** Marketing recibe la decisión de sus diseños y los inmuebles nuevos. El resto del equipo ve todos los canales. */
export function canalesVisibles(role: Role | null | undefined) {
  if (role === "marketing") return [CANAL_ESTUDIO_MARKETING, CANAL_INMUEBLE_MARKETING];
  return CANALES_AVISO;
}

export type PrefsAviso = Record<CanalAviso, boolean>;

export const PREFS_AVISO_DEFAULT: PrefsAviso = {
  visitas: true,
  recordatorios: true,
  agenda: true,
  tareas_hoy: true,
  tareas_vencidas: true,
  menciones: true,
  partes: true,
  encargos: true,
  soporte: true,
  estudio: true,
  inmuebles: true,
};

/** Hora de España del recordatorio diario si la persona no elige otra. */
export const HORA_DIARIA_DEFECTO = 10;

export const SELECT_PREFS_AVISO =
  "visitas, recordatorios, agenda, tareas_hoy, tareas_vencidas, menciones, partes, encargos, soporte, estudio, inmuebles, hora_diaria";

export function horaDiariaDe(row: { hora_diaria?: number | null } | null | undefined): number {
  const hora = row?.hora_diaria;
  if (typeof hora === "number" && Number.isInteger(hora) && hora >= 0 && hora <= 23) return hora;
  return HORA_DIARIA_DEFECTO;
}

export function prefsCompletas(row: Partial<PrefsAviso> | null | undefined): PrefsAviso {
  return {
    visitas: row?.visitas ?? PREFS_AVISO_DEFAULT.visitas,
    recordatorios: row?.recordatorios ?? PREFS_AVISO_DEFAULT.recordatorios,
    agenda: row?.agenda ?? PREFS_AVISO_DEFAULT.agenda,
    tareas_hoy: row?.tareas_hoy ?? PREFS_AVISO_DEFAULT.tareas_hoy,
    tareas_vencidas: row?.tareas_vencidas ?? PREFS_AVISO_DEFAULT.tareas_vencidas,
    menciones: row?.menciones ?? PREFS_AVISO_DEFAULT.menciones,
    partes: row?.partes ?? PREFS_AVISO_DEFAULT.partes,
    encargos: row?.encargos ?? PREFS_AVISO_DEFAULT.encargos,
    soporte: row?.soporte ?? PREFS_AVISO_DEFAULT.soporte,
    estudio: row?.estudio ?? PREFS_AVISO_DEFAULT.estudio,
    inmuebles: row?.inmuebles ?? PREFS_AVISO_DEFAULT.inmuebles,
  };
}

export function canalDeTipo(tipo: string): CanalAviso {
  if (tipo === "visita") return "visitas";
  if (tipo === "recordatorio") return "recordatorios";
  if (tipo === "tarea") return "tareas_hoy";
  if (tipo === "tarea-vencida") return "tareas_vencidas";
  if (tipo === "mencion") return "menciones";
  if (tipo === "parte") return "partes";
  if (tipo === "soporte") return "soporte";
  if (tipo === "estudio") return "estudio";
  return "agenda";
}

export function itemPermitido(tipo: string, prefs: PrefsAviso): boolean {
  return prefs[canalDeTipo(tipo)] !== false;
}
