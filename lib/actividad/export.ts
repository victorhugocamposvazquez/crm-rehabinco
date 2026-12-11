import { formatoDuracion } from "@/lib/time/replay";
import { etiquetasContadores } from "./acciones";
import type { FilaEquipoActividad, InformeTrabajo } from "./tipos";

function csvEscape(v: string): string {
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function csvInforme(informe: InformeTrabajo): string {
  const lines = [
    "campo,valor",
    `usuario,${csvEscape(informe.nombre)}`,
    `periodo,${informe.periodo}`,
    `desde,${informe.desde}`,
    `hasta,${informe.hasta}`,
    `horas_efectivas,${formatoDuracion(informe.jornada.efectivasMs)}`,
    `horas_previstas,${formatoDuracion(informe.jornada.previstasMs)}`,
    `pausas,${formatoDuracion(informe.jornada.pausaMs)}`,
    `dias_teletrabajo,${informe.jornada.remoteDays}`,
    `dias_con_trabajo,${informe.jornada.daysWithWork}`,
    `minutos_crm,${informe.sesion.minutosActivos}`,
    `sesiones_crm,${informe.sesion.sesiones}`,
    `total_acciones,${informe.totalAcciones}`,
  ];
  for (const { key, label } of etiquetasContadores()) {
    lines.push(`${csvEscape(label)},${informe.acciones[key]}`);
  }
  for (const a of informe.alertas) {
    lines.push(`alerta,${csvEscape(a.mensaje)}`);
  }
  return lines.join("\n");
}

export function csvEquipo(filas: FilaEquipoActividad[]): string {
  const header = [
    "nombre",
    "rol",
    "horas_efectivas",
    "minutos_crm",
    "dias_teletrabajo",
    "dias_trabajo",
    "acciones",
    "alertas",
  ];
  const lines = [header.join(",")];
  for (const f of filas) {
    lines.push(
      [
        csvEscape(f.nombre),
        csvEscape(f.role),
        formatoDuracion(f.efectivasMs),
        String(f.minutosCrm),
        String(f.remoteDays),
        String(f.daysWithWork),
        String(f.totalAcciones),
        String(f.alertas),
      ].join(",")
    );
  }
  return lines.join("\n");
}
