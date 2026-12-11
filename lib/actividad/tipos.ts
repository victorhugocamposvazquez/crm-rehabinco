/** Informes de trabajo / teletrabajo: tipos del periodo y del informe. */

export type PeriodoActividad = "dia" | "semana" | "mes" | "anio";

export type ContadoresAcciones = {
  contactos: number;
  notas: number;
  llamadas: number;
  tareas_creadas: number;
  tareas_hechas: number;
  tareas_comentarios: number;
  citas: number;
  inmuebles: number;
  demandas: number;
  catastro: number;
  busquedas_catastro: number;
  zonas_catastro: number;
  encargos: number;
  portales: number;
  valoraciones: number;
  documentos: number;
  fotos_subidas: number;
  docs_inmueble: number;
  presupuestos: number;
  facturas: number;
  creatividades: number;
  revisiones_estudio: number;
  soporte: number;
  formularios: number;
  guardados: number;
  /** Navegación, clics de acción y otros eventos cliente (sin formularios/guardados). */
  eventos_cliente: number;
  fichajes: number;
};

export const CONTADORES_CERO: ContadoresAcciones = {
  contactos: 0,
  notas: 0,
  llamadas: 0,
  tareas_creadas: 0,
  tareas_hechas: 0,
  tareas_comentarios: 0,
  citas: 0,
  inmuebles: 0,
  demandas: 0,
  catastro: 0,
  busquedas_catastro: 0,
  zonas_catastro: 0,
  encargos: 0,
  portales: 0,
  valoraciones: 0,
  documentos: 0,
  fotos_subidas: 0,
  docs_inmueble: 0,
  presupuestos: 0,
  facturas: 0,
  creatividades: 0,
  revisiones_estudio: 0,
  soporte: 0,
  formularios: 0,
  guardados: 0,
  eventos_cliente: 0,
  fichajes: 0,
};

export type EventoTimeline = {
  at: string;
  tipo: "fichaje" | "crm" | "sesion" | "formulario" | "guardado" | "evento";
  etiqueta: string;
  detalle?: string;
  path?: string;
};

export type AlertaActividad = {
  codigo: "remoto_sin_sesion" | "sin_salida" | "mas_de_9h" | "fichado_sin_acciones";
  mensaje: string;
};

export type ResumenSesion = {
  minutosActivos: number;
  primeraAt: string | null;
  ultimaAt: string | null;
  sesiones: number;
  heartbeats: number;
};

export type ResumenJornada = {
  efectivasMs: number;
  pausaMs: number;
  previstasMs: number;
  remoteDays: number;
  daysWithWork: number;
  officeDays: number;
  missingOutDays: string[];
  overNineDays: string[];
};

export type InformeTrabajo = {
  userId: string;
  nombre: string;
  role: string;
  color?: string;
  propio?: boolean;
  etiquetaPerfil?: string;
  periodo: PeriodoActividad;
  desde: string;
  hasta: string;
  jornada: ResumenJornada;
  sesion: ResumenSesion;
  acciones: ContadoresAcciones;
  totalAcciones: number;
  alertas: AlertaActividad[];
  timeline: EventoTimeline[];
  avisoPrivacidad: string;
};

export type FilaEquipoActividad = {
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
};

export const AVISO_PRIVACIDAD =
  "Se registra el uso del CRM (acciones, formularios y pestaña abierta). No se controlan otras apps ni el escritorio.";
