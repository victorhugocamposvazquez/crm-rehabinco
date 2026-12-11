/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ContadoresAcciones, EventoTimeline } from "./tipos";
import { CONTADORES_CERO } from "./tipos";

export function totalAcciones(c: ContadoresAcciones): number {
  return Object.values(c).reduce((s, n) => s + n, 0);
}

export function mergeAccionesJson(raw: unknown): ContadoresAcciones {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...CONTADORES_CERO };
  const src = raw as Record<string, unknown>;
  const out = { ...CONTADORES_CERO };
  for (const key of Object.keys(CONTADORES_CERO) as (keyof ContadoresAcciones)[]) {
    const v = src[key];
    if (typeof v === "number" && Number.isFinite(v) && v >= 0) out[key] = Math.floor(v);
  }
  return out;
}

async function countEq(
  db: any,
  table: string,
  userCol: string,
  userId: string,
  desdeIso: string,
  hastaIsoExcl: string,
  timeCol = "created_at",
  extra?: (q: any) => any
): Promise<number> {
  let q = db.from(table).select("id", { count: "exact", head: true }).eq(userCol, userId).gte(timeCol, desdeIso).lt(timeCol, hastaIsoExcl);
  if (extra) q = extra(q);
  const res = await q;
  return res.count ?? 0;
}

/** Cuenta acciones atribuibles al usuario en el rango. Preferible con admin client. */
export async function contarAccionesUsuario(
  db: any,
  userId: string,
  desdeIso: string,
  hastaIsoExcl: string
): Promise<ContadoresAcciones> {
  const [
    contactos,
    notasRows,
    tareasCreadas,
    tareasHechas,
    tareasAct,
    citas,
    inmuebles,
    demandas,
    catastro,
    encargos,
    portales,
    valoraciones,
    partes,
    arras,
    honorarios,
    exclusivas,
    arrendamiento,
    presupuestos,
    facturas,
    creatividades,
    soporte,
  ] = await Promise.all([
    countEq(db, "clientes", "user_id", userId, desdeIso, hastaIsoExcl),
    db
      .from("clientes_notas")
      .select("id, tipo")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl),
    countEq(db, "tareas", "creado_por", userId, desdeIso, hastaIsoExcl),
    countEq(db, "tareas", "comercial_id", userId, desdeIso, hastaIsoExcl, "created_at", (q: any) =>
      q.eq("estado", "hecha")
    ),
    countEq(db, "tareas_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "citas", "comercial_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "propiedades", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "demandas", "comercial_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "catastro_explorer_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "captacion_encargo_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "captacion_anuncios_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "avm_valuations", "created_by", userId, desdeIso, hastaIsoExcl),
    countEq(db, "partes_visita", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "contratos_arras", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "hojas_encargo_honorarios", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "hojas_encargo_exclusiva", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "contratos_arrendamiento", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "presupuestos", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "facturas", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "creatividades", "autor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "support_tickets", "user_id", userId, desdeIso, hastaIsoExcl),
  ]);

  let notas = 0;
  let llamadas = 0;
  for (const row of (notasRows.data ?? []) as Array<{ tipo?: string }>) {
    if (row.tipo === "llamada") llamadas += 1;
    else notas += 1;
  }

  return {
    ...CONTADORES_CERO,
    contactos,
    notas,
    llamadas,
    tareas_creadas: tareasCreadas,
    tareas_hechas: tareasHechas,
    tareas_comentarios: tareasAct,
    citas,
    inmuebles,
    demandas,
    catastro,
    encargos,
    portales,
    valoraciones,
    documentos: partes + arras + honorarios + exclusivas + arrendamiento,
    presupuestos,
    facturas,
    creatividades,
    soporte,
  };
}

/** Timeline reducido de acciones CRM del día (máx. 40). */
export async function timelineAccionesDia(
  db: any,
  userId: string,
  desdeIso: string,
  hastaIsoExcl: string
): Promise<EventoTimeline[]> {
  const eventos: EventoTimeline[] = [];

  const [notas, tareasAct, catastro, encargos, portales] = await Promise.all([
    db
      .from("clientes_notas")
      .select("created_at, tipo, texto")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("tareas_actividad")
      .select("created_at, tipo, texto")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("catastro_explorer_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
    db
      .from("captacion_encargo_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
    db
      .from("captacion_anuncios_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  for (const r of (notas.data ?? []) as Array<{ created_at: string; tipo?: string; texto?: string }>) {
    eventos.push({
      at: r.created_at,
      tipo: "crm",
      etiqueta: r.tipo === "llamada" ? "Llamada" : "Nota",
      detalle: (r.texto ?? "").slice(0, 80) || undefined,
    });
  }
  for (const r of (tareasAct.data ?? []) as Array<{ created_at: string; tipo?: string; texto?: string }>) {
    eventos.push({
      at: r.created_at,
      tipo: "crm",
      etiqueta: "Tarea",
      detalle: (r.texto ?? r.tipo ?? "").slice(0, 80) || undefined,
    });
  }
  for (const r of (catastro.data ?? []) as Array<{ created_at: string; tipo?: string; detalle?: string | null }>) {
    eventos.push({
      at: r.created_at,
      tipo: "crm",
      etiqueta: "Catastro",
      detalle: (r.detalle ?? r.tipo ?? "").slice(0, 80) || undefined,
    });
  }
  for (const r of (encargos.data ?? []) as Array<{ created_at: string; tipo?: string; detalle?: string | null }>) {
    eventos.push({
      at: r.created_at,
      tipo: "crm",
      etiqueta: "Encargo",
      detalle: (r.detalle ?? r.tipo ?? "").slice(0, 80) || undefined,
    });
  }
  for (const r of (portales.data ?? []) as Array<{ created_at: string; tipo?: string; detalle?: string | null }>) {
    eventos.push({
      at: r.created_at,
      tipo: "crm",
      etiqueta: "Portal",
      detalle: (r.detalle ?? r.tipo ?? "").slice(0, 80) || undefined,
    });
  }

  return eventos.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 40);
}

export function etiquetasContadores(): Array<{ key: keyof ContadoresAcciones; label: string }> {
  return [
    { key: "contactos", label: "Contactos" },
    { key: "notas", label: "Notas" },
    { key: "llamadas", label: "Llamadas" },
    { key: "tareas_creadas", label: "Tareas creadas" },
    { key: "tareas_hechas", label: "Tareas hechas" },
    { key: "tareas_comentarios", label: "Comentarios de tarea" },
    { key: "citas", label: "Citas" },
    { key: "inmuebles", label: "Inmuebles" },
    { key: "demandas", label: "Demandas" },
    { key: "catastro", label: "Catastro" },
    { key: "encargos", label: "Encargos" },
    { key: "portales", label: "Portales" },
    { key: "valoraciones", label: "Valoraciones" },
    { key: "documentos", label: "Documentos legales" },
    { key: "presupuestos", label: "Presupuestos" },
    { key: "facturas", label: "Facturas" },
    { key: "creatividades", label: "Creatividades" },
    { key: "soporte", label: "Soporte" },
  ];
}
