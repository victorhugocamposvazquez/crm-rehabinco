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

async function countSafe(promise: PromiseLike<{ count?: number | null; error?: unknown }>): Promise<number> {
  try {
    const res = await promise;
    if (res.error) return 0;
    return res.count ?? 0;
  } catch {
    return 0;
  }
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
  let q = db
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq(userCol, userId)
    .gte(timeCol, desdeIso)
    .lt(timeCol, hastaIsoExcl);
  if (extra) q = extra(q);
  return countSafe(q);
}

/** Cuenta con OR de columnas de autor (sin doble conteo exacto: usa or de PostgREST). */
async function countOr(
  db: any,
  table: string,
  orFilter: string,
  desdeIso: string,
  hastaIsoExcl: string,
  timeCol = "created_at",
  extra?: (q: any) => any
): Promise<number> {
  let q = db
    .from(table)
    .select("id", { count: "exact", head: true })
    .or(orFilter)
    .gte(timeCol, desdeIso)
    .lt(timeCol, hastaIsoExcl);
  if (extra) q = extra(q);
  return countSafe(q);
}

/** Cuenta acciones atribuibles al usuario en el rango. Preferible con admin client. */
export async function contarAccionesUsuario(
  db: any,
  userId: string,
  desdeIso: string,
  hastaIsoExcl: string
): Promise<ContadoresAcciones> {
  const orProp = `user_id.eq.${userId},comercial_id.eq.${userId},captado_por.eq.${userId}`;
  const orDoc = `user_id.eq.${userId},comercial_id.eq.${userId}`;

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
    busquedas,
    zonas,
    reviews,
    encargos,
    portales,
    valoraciones,
    partes,
    arras,
    honorarios,
    exclusivas,
    arrendamiento,
    pagoAplazado,
    fotos,
    docsInm,
    presupuestos,
    facturas,
    creatividades,
    revisiones,
    soporte,
    soporteMsg,
    formularios,
    guardados,
    eventosCliente,
    fichajes,
  ] = await Promise.all([
    countEq(db, "clientes", "user_id", userId, desdeIso, hastaIsoExcl),
    db
      .from("clientes_notas")
      .select("id, tipo")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl),
    countOr(db, "tareas", `creado_por.eq.${userId},comercial_id.eq.${userId}`, desdeIso, hastaIsoExcl),
    countOr(
      db,
      "tareas",
      `creado_por.eq.${userId},comercial_id.eq.${userId}`,
      desdeIso,
      hastaIsoExcl,
      "updated_at",
      (q: any) => q.eq("estado", "hecha")
    ),
    countEq(db, "tareas_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    // Citas del periodo por momento de la cita (no solo alta)
    countEq(db, "citas", "comercial_id", userId, desdeIso, hastaIsoExcl, "empieza"),
    countOr(db, "propiedades", orProp, desdeIso, hastaIsoExcl, "created_at", (q: any) =>
      q.is("deleted_at", null)
    ),
    countEq(db, "demandas", "comercial_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "catastro_explorer_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "catastro_explorer_searches", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "catastro_zone_sessions", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "catastro_explorer_reviews", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "captacion_encargo_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "captacion_anuncios_actividad", "actor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "avm_valuations", "created_by", userId, desdeIso, hastaIsoExcl),
    countOr(db, "partes_visita", orDoc, desdeIso, hastaIsoExcl),
    countOr(db, "contratos_arras", orDoc, desdeIso, hastaIsoExcl),
    countOr(db, "hojas_encargo_honorarios", orDoc, desdeIso, hastaIsoExcl),
    countOr(db, "hojas_encargo_exclusiva", orDoc, desdeIso, hastaIsoExcl),
    countOr(db, "contratos_arrendamiento", orDoc, desdeIso, hastaIsoExcl),
    countOr(db, "contratos_pago_aplazado", orDoc, desdeIso, hastaIsoExcl),
    countEq(db, "inmueble_media", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "inmueble_documentos", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "presupuestos", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "facturas", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "creatividades", "autor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "estudio_revisiones", "autor_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "support_tickets", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "support_ticket_messages", "user_id", userId, desdeIso, hastaIsoExcl),
    countEq(db, "crm_uso_evento", "user_id", userId, desdeIso, hastaIsoExcl, "at", (q: any) =>
      q.eq("tipo", "formulario")
    ),
    countEq(db, "crm_uso_evento", "user_id", userId, desdeIso, hastaIsoExcl, "at", (q: any) =>
      q.in("tipo", ["guardado", "api_write"])
    ),
    // Navegación / clics / otros (sin duplicar formularios ni guardados)
    countEq(db, "crm_uso_evento", "user_id", userId, desdeIso, hastaIsoExcl, "at", (q: any) =>
      q.in("tipo", ["navegacion", "click", "otro", "busqueda"])
    ),
    countEq(db, "fichaje_punches", "user_id", userId, desdeIso, hastaIsoExcl, "at"),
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
    catastro: catastro + reviews,
    busquedas_catastro: busquedas,
    zonas_catastro: zonas,
    encargos,
    portales,
    valoraciones,
    documentos: partes + arras + honorarios + exclusivas + arrendamiento + pagoAplazado,
    fotos_subidas: fotos,
    docs_inmueble: docsInm,
    presupuestos,
    facturas,
    creatividades,
    revisiones_estudio: revisiones,
    soporte: soporte + soporteMsg,
    formularios,
    guardados,
    eventos_cliente: eventosCliente,
    fichajes,
  };
}

type RowAt = { created_at?: string; at?: string; tipo?: string; texto?: string; detalle?: string | null; path?: string };

function pushRows(
  eventos: EventoTimeline[],
  rows: RowAt[] | null | undefined,
  etiqueta: string,
  tipo: EventoTimeline["tipo"] = "crm",
  detalleDe?: (r: RowAt) => string | undefined
) {
  for (const r of rows ?? []) {
    const at = r.created_at ?? r.at;
    if (!at) continue;
    eventos.push({
      at,
      tipo,
      etiqueta,
      detalle: detalleDe?.(r),
      path: r.path,
    });
  }
}

/** Timeline de acciones + eventos cliente (hasta 80). */
export async function timelineAccionesDia(
  db: any,
  userId: string,
  desdeIso: string,
  hastaIsoExcl: string
): Promise<EventoTimeline[]> {
  const eventos: EventoTimeline[] = [];

  const [
    notas,
    tareasAct,
    catastro,
    encargos,
    portales,
    citas,
    props,
    partes,
    creatividades,
    eventosCli,
    busquedas,
    media,
  ] = await Promise.all([
    db
      .from("clientes_notas")
      .select("created_at, tipo, texto")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(20),
    db
      .from("tareas_actividad")
      .select("created_at, tipo, texto")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(20),
    db
      .from("catastro_explorer_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("captacion_encargo_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("captacion_anuncios_actividad")
      .select("created_at, tipo, detalle")
      .eq("actor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("citas")
      .select("created_at, empieza, titulo, tipo")
      .eq("comercial_id", userId)
      .gte("empieza", desdeIso)
      .lt("empieza", hastaIsoExcl)
      .order("empieza", { ascending: false })
      .limit(15),
    db
      .from("propiedades")
      .select("created_at, referencia, titulo")
      .or(`user_id.eq.${userId},comercial_id.eq.${userId},captado_por.eq.${userId}`)
      .is("deleted_at", null)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(15),
    db
      .from("partes_visita")
      .select("created_at, inmueble_referencia, estado")
      .or(`user_id.eq.${userId},comercial_id.eq.${userId}`)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
    db
      .from("creatividades")
      .select("created_at, plantilla, objetivo")
      .eq("autor_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
    db
      .from("crm_uso_evento")
      .select("at, tipo, path, detalle")
      .eq("user_id", userId)
      .gte("at", desdeIso)
      .lt("at", hastaIsoExcl)
      .order("at", { ascending: false })
      .limit(40),
    db
      .from("catastro_explorer_searches")
      .select("created_at")
      .eq("user_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
    db
      .from("inmueble_media")
      .select("created_at")
      .eq("user_id", userId)
      .gte("created_at", desdeIso)
      .lt("created_at", hastaIsoExcl)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  pushRows(eventos, notas.data, "Nota / llamada", "crm", (r) =>
    r.tipo === "llamada" ? "Llamada" : (r.texto ?? "").slice(0, 80)
  );
  pushRows(eventos, tareasAct.data, "Tarea", "crm", (r) => (r.texto ?? r.tipo ?? "").slice(0, 80));
  pushRows(eventos, catastro.data, "Catastro", "crm", (r) => (r.detalle ?? r.tipo ?? "").slice(0, 80));
  pushRows(eventos, encargos.data, "Encargo", "crm", (r) => (r.detalle ?? r.tipo ?? "").slice(0, 80));
  pushRows(eventos, portales.data, "Portal", "crm", (r) => (r.detalle ?? r.tipo ?? "").slice(0, 80));
  pushRows(
    eventos,
    (citas.data as Array<RowAt & { empieza?: string; titulo?: string }> | null)?.map((r) => ({
      ...r,
      created_at: r.empieza ?? r.created_at,
    })),
    "Cita",
    "crm",
    (r) => ((r as { titulo?: string }).titulo ?? r.tipo ?? "").slice(0, 80)
  );
  pushRows(
    eventos,
    props.data as RowAt[] | null,
    "Inmueble",
    "crm",
    (r) =>
      ((r as { referencia?: string; titulo?: string }).referencia ||
        (r as { titulo?: string }).titulo ||
        "")
        .toString()
        .slice(0, 80)
  );
  pushRows(
    eventos,
    partes.data as RowAt[] | null,
    "Parte de visita",
    "crm",
    (r) =>
      ((r as { inmueble_referencia?: string }).inmueble_referencia ||
        (r as { estado?: string }).estado ||
        "")
        .toString()
        .slice(0, 80)
  );
  pushRows(
    eventos,
    creatividades.data as RowAt[] | null,
    "Creatividad",
    "crm",
    (r) => ((r as { plantilla?: string }).plantilla ?? "").slice(0, 80)
  );
  pushRows(eventos, busquedas.data, "Búsqueda catastro", "crm");
  pushRows(eventos, media.data, "Foto subida", "crm");

  for (const r of (eventosCli.data ?? []) as Array<{
    at: string;
    tipo: string;
    path?: string;
    detalle?: string | null;
  }>) {
    const tipoEv: EventoTimeline["tipo"] =
      r.tipo === "formulario" ? "formulario" : r.tipo === "guardado" || r.tipo === "api_write" ? "guardado" : "evento";
    eventos.push({
      at: r.at,
      tipo: tipoEv,
      etiqueta:
        r.tipo === "formulario"
          ? "Formulario"
          : r.tipo === "guardado" || r.tipo === "api_write"
            ? "Guardado"
            : r.tipo === "navegacion"
              ? "Navegación"
              : r.tipo,
      detalle: (r.detalle || r.path || "").slice(0, 100) || undefined,
      path: r.path,
    });
  }

  return eventos.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 80);
}

export function etiquetasContadores(): Array<{ key: keyof ContadoresAcciones; label: string }> {
  return [
    { key: "fichajes", label: "Fichajes" },
    { key: "formularios", label: "Formularios" },
    { key: "guardados", label: "Guardados" },
    { key: "eventos_cliente", label: "Navegación / clics" },
    { key: "contactos", label: "Contactos" },
    { key: "notas", label: "Notas" },
    { key: "llamadas", label: "Llamadas" },
    { key: "tareas_creadas", label: "Tareas creadas" },
    { key: "tareas_hechas", label: "Tareas hechas" },
    { key: "tareas_comentarios", label: "Comentarios de tarea" },
    { key: "citas", label: "Citas" },
    { key: "inmuebles", label: "Inmuebles" },
    { key: "fotos_subidas", label: "Fotos subidas" },
    { key: "docs_inmueble", label: "Docs de inmueble" },
    { key: "demandas", label: "Demandas" },
    { key: "catastro", label: "Catastro (actividad)" },
    { key: "busquedas_catastro", label: "Búsquedas catastro" },
    { key: "zonas_catastro", label: "Zonas catastro" },
    { key: "encargos", label: "Encargos" },
    { key: "portales", label: "Portales" },
    { key: "valoraciones", label: "Valoraciones" },
    { key: "documentos", label: "Documentos legales" },
    { key: "presupuestos", label: "Presupuestos" },
    { key: "facturas", label: "Facturas" },
    { key: "creatividades", label: "Creatividades" },
    { key: "revisiones_estudio", label: "Revisiones estudio" },
    { key: "soporte", label: "Soporte" },
  ];
}
