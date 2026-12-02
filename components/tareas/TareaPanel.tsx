"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CalendarDays, MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { TimeInput } from "@/components/ui/time-input";
import { FechaInput } from "@/components/ui/fecha-hora";
import { Sheet } from "@/components/ui/sheet";
import { AvatarComercial } from "@/components/ui/avatar-comercial";
import { CampoComentario, TextoConMenciones } from "@/components/tareas/CampoComentario";
import { useFichaPeek } from "@/components/crm/FichaPeek";
import { relacionUno } from "@/lib/citas/citas";
import { avisarEvento } from "@/lib/alertas/avisar-cliente";
import { inmuebleDesdeNotasCaptacion } from "@/lib/captacion/portales/contacto";
import { diaDeVisita, textoWhatsappParteVisita, textoWhatsappVisitaHoy } from "@/lib/citas/whatsapp-visita";
import { telWhatsApp } from "@/lib/ui/estados-vista";
import { nombreYApellido } from "@/lib/ui/tokens";
import { mensajeGuardado } from "@/lib/ui/mensaje-guardado";
import { cn } from "@/lib/utils";
import { Selector } from "@/components/ui/selector";
import {
  COLUMNAS_TAREA,
  columnaDeTarea,
  cuandoComentario,
  textoVinculoTarea,
  venceLargo,
  type ColumnaTarea,
} from "@/lib/tareas/tareas";

export type TareaDetalle = {
  id: string;
  comercial_id: string;
  creado_por?: string | null;
  mencionados?: string[] | null;
  titulo: string;
  vence: string | null;
  hora?: string | null;
  estado: string;
  finca_reference: string | null;
  propiedad_id: string | null;
  cliente_id: string | null;
  demanda_id?: string | null;
  cita_id?: string | null;
  parte_visita_id?: string | null;
  created_at?: string | null;
  propiedades?: {
    titulo?: string | null;
    direccion?: string | null;
    localidad?: string | null;
    referencia?: string | null;
    habitaciones?: number | null;
    superficie_m2?: number | null;
    precio_venta?: number | null;
    precio_alquiler?: number | null;
    tipo_operacion?: string | null;
  } | null;
  clientes?: { nombre?: string | null; telefono?: string | null } | null;
  demandas?: { tipo_operacion?: string | null } | null;
  partes_visita?: { inmueble_direccion?: string | null; fecha_visita?: string | null } | null;
  cita?: { tipo?: string | null; lugar?: string | null; empieza?: string | null; notas?: string | null } | null;
  profiles?: { nombre_completo?: string | null; color?: string | null; email?: string | null } | null;
  creador?: { nombre_completo?: string | null; color?: string | null; email?: string | null } | null;
};

type Actividad = {
  id: string;
  cuando: string;
  texto: string;
  actor?: { nombre?: string | null; color?: string | null } | null;
};

export function TareaPanel({
  tarea,
  hoy,
  userId,
  comerciales,
  onClose,
  onPatch,
  onToggle,
  onMover,
  onEliminar,
}: {
  tarea: TareaDetalle | null;
  hoy: string;
  userId: string;
  comerciales: Array<{ id: string; nombre: string; color: string | null }>;
  onClose: () => void;
  onPatch: (id: string, patch: Record<string, unknown>) => Promise<void>;
  onToggle: (id: string) => void;
  onMover: (id: string, col: ColumnaTarea) => void;
  onEliminar?: (id: string) => Promise<void>;
  onNotasCita?: (notas: string | null) => Promise<void>;
  puedeEscribirNotas?: boolean;
}) {
  const [titulo, setTitulo] = useState("");
  const [finca, setFinca] = useState("");
  const [actividad, setActividad] = useState<Actividad[]>([]);
  const [propsOpts, setPropsOpts] = useState<Array<{ id: string; label: string }>>([]);
  const [cliOpts, setCliOpts] = useState<Array<{ id: string; label: string; telefono?: string | null }>>([]);
  const [demOpts, setDemOpts] = useState<Array<{ id: string; label: string }>>([]);
  const [parteOpts, setParteOpts] = useState<Array<{ id: string; label: string; propiedadId: string | null }>>([]);
  const [confirmEliminar, setConfirmEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [editNotaId, setEditNotaId] = useState<string | null>(null);
  const [editNotaTexto, setEditNotaTexto] = useState("");
  const [guardandoNota, setGuardandoNota] = useState(false);
  const [parteCita, setParteCita] = useState<{
    visitante_nombre: string | null;
    inmueble_direccion: string | null;
    agente_nombre: string | null;
  } | null>(null);
  const { abrir: abrirFicha } = useFichaPeek();

  useEffect(() => {
    setTitulo(tarea?.titulo ?? "");
    setFinca(tarea?.finca_reference ?? "");
    setConfirmEliminar(false);
    setEliminando(false);
    setEditNotaId(null);
    setEditNotaTexto("");
  }, [tarea?.id, tarea?.titulo]);

  useEffect(() => {
    if (!tarea) {
      setActividad([]);
      return;
    }
    const supabase = createClient();
    let cancelled = false;
    void supabase
      .from("tareas_actividad")
      .select("id, texto, created_at, profiles:actor_id(nombre_completo, color)")
      .eq("tarea_id", tarea.id)
      .eq("tipo", "nota")
      .order("created_at")
      .then(({ data }) => {
        if (cancelled) return;
        setActividad(
          ((data ?? []) as Array<{
            id: string;
            texto: string;
            created_at: string;
            profiles?: { nombre_completo?: string | null; color?: string | null } | { nombre_completo?: string | null; color?: string | null }[] | null;
          }>).map((row) => {
            const actor = relacionUno(row.profiles);
            return {
              id: row.id,
              cuando: cuandoComentario(row.created_at, hoy),
              texto: row.texto,
              actor: actor ? { nombre: actor.nombre_completo, color: actor.color } : null,
            };
          })
        );
      });
    return () => {
      cancelled = true;
    };
  }, [tarea?.id, hoy]);

  useEffect(() => {
    if (!tarea) return;
    const supabase = createClient();
    void supabase
      .from("propiedades")
      .select("id, titulo, direccion, referencia")
      .order("updated_at", { ascending: false })
      .limit(200)
      .then(({ data }) =>
        setPropsOpts(
          (data ?? []).map((p) => ({
            id: p.id,
            label: [p.referencia, p.titulo || p.direccion].filter(Boolean).join(" · ") || "Inmueble",
          }))
        )
      );
    void supabase
      .from("clientes")
      .select("id, nombre, telefono")
      .eq("activo", true)
      .order("nombre")
      .limit(200)
      .then(({ data }) =>
        setCliOpts(
          (data ?? []).map((c) => ({
            id: c.id,
            label: c.nombre,
            telefono: c.telefono?.trim() || null,
          }))
        )
      );
    void supabase
      .from("demandas")
      .select("id, tipo_operacion, clientes:cliente_id(nombre)")
      .in("estado", ["activa", "pausada"])
      .order("updated_at", { ascending: false })
      .limit(200)
      .then(({ data }) =>
        setDemOpts(
          ((data ?? []) as Array<{
            id: string;
            tipo_operacion: string;
            clientes?: { nombre?: string | null } | { nombre?: string | null }[] | null;
          }>).map((d) => ({
            id: d.id,
            label: `${relacionUno(d.clientes)?.nombre ?? "Cliente"} · ${d.tipo_operacion}`,
          }))
        )
      );
    void supabase
      .from("partes_visita")
      .select("id, inmueble_direccion, fecha_visita, propiedad_id")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) =>
        setParteOpts(
          (data ?? []).map((p) => ({
            id: p.id,
            propiedadId: p.propiedad_id,
            label: [p.inmueble_direccion, p.fecha_visita].filter(Boolean).join(" · ") || "Parte",
          }))
        )
      );
  }, [tarea?.id]);

  useEffect(() => {
    if (!tarea?.cita_id || tarea.cita?.tipo !== "visita") {
      setParteCita(null);
      return;
    }
    const supabase = createClient();
    let cancelado = false;
    void supabase
      .from("partes_visita")
      .select("visitante_nombre, inmueble_direccion, agente_nombre")
      .eq("cita_id", tarea.cita_id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelado) setParteCita(data);
      });
    return () => {
      cancelado = true;
    };
  }, [tarea?.cita_id, tarea?.cita?.tipo]);

  if (!tarea) return null;

  const col = columnaDeTarea(tarea.vence, hoy, tarea.estado);
  const colMeta = COLUMNAS_TAREA.find((c) => c.id === col);
  const hecha = tarea.estado === "hecha";
  const nombreCreador =
    nombreYApellido(
      tarea.creador?.nombre_completo ?? comerciales.find((c) => c.id === tarea.creado_por)?.nombre,
      tarea.creador?.email
    ) || "—";
  const nombreAsignado =
    nombreYApellido(
      tarea.profiles?.nombre_completo ?? comerciales.find((c) => c.id === tarea.comercial_id)?.nombre,
      tarea.profiles?.email
    ) || "—";
  const inmuebleCaptacion = tarea.propiedad_id ? null : inmuebleDesdeNotasCaptacion(tarea.cita?.notas, tarea.cita?.lugar);
  const vinculo = textoVinculoTarea({
    propiedad: [tarea.propiedades?.referencia, tarea.propiedades?.titulo || tarea.propiedades?.direccion]
      .filter(Boolean)
      .join(" · ") || inmuebleCaptacion,
    cliente: tarea.clientes?.nombre
      ? [tarea.clientes.nombre, tarea.clientes.telefono?.trim()].filter(Boolean).join(" · ")
      : null,
    finca: tarea.finca_reference,
    demanda: tarea.demandas?.tipo_operacion ? `Demanda ${tarea.demandas.tipo_operacion}` : null,
    parte: tarea.partes_visita?.inmueble_direccion,
  });
  const destinoPrincipal = tarea.propiedad_id
    ? ({ tipo: "propiedad", id: tarea.propiedad_id } as const)
    : tarea.cliente_id
      ? ({ tipo: "cliente", id: tarea.cliente_id } as const)
      : tarea.finca_reference
        ? ({ tipo: "finca", id: tarea.finca_reference } as const)
        : tarea.demanda_id
          ? ({ tipo: "demanda", id: tarea.demanda_id } as const)
          : tarea.parte_visita_id
            ? ({ tipo: "parte", id: tarea.parte_visita_id } as const)
            : null;

  const guardarTitulo = () => {
    const limpio = titulo.trim();
    if (!limpio || limpio === tarea.titulo) {
      setTitulo(tarea.titulo);
      return;
    }
    void onPatch(tarea.id, { titulo: limpio });
  };

  const guardarNota = async (texto: string, mencionados: string[]) => {
    if (mencionados.length > 0) {
      const unidos = [...new Set([...(tarea.mencionados ?? []), ...mencionados])];
      await onPatch(tarea.id, { mencionados: unidos });
    }
    const supabase = createClient();
    const legacy = tarea.cita?.notas?.trim() || "";
    if (legacy && !actividad.some((a) => a.texto.trim() === legacy)) {
      await supabase.from("tareas_actividad").insert({
        tarea_id: tarea.id,
        actor_id: null,
        tipo: "nota",
        texto: legacy,
      });
    }
    const { data, error } = await supabase
      .from("tareas_actividad")
      .insert({ tarea_id: tarea.id, actor_id: userId, tipo: "nota", texto, mencionados })
      .select("id, created_at")
      .single();
    const aviso = mensajeGuardado(error, "No se ha podido guardar el comentario.", data);
    if (aviso || !data) {
      toast.error(aviso ?? "No se ha podido guardar el comentario.");
      return;
    }
    if (mencionados.length > 0) avisarEvento("mencion", data.id);
    const yo = comerciales.find((c) => c.id === userId);
    setActividad((prev) => [
      ...prev,
      { id: data.id, cuando: cuandoComentario(data.created_at, hoy), texto, actor: yo ? { nombre: yo.nombre, color: yo.color } : null },
    ]);
  };

  const guardarEdicionNota = async (id: string) => {
    const body = editNotaTexto.trim();
    if (!body || guardandoNota) return;
    setGuardandoNota(true);
    try {
      const { error } = await createClient()
        .from("tareas_actividad")
        .update({ texto: body })
        .eq("id", id)
        .eq("tipo", "nota");
      if (error) {
        toast.error(error.message);
        return;
      }
      setActividad((prev) => prev.map((a) => (a.id === id ? { ...a, texto: body } : a)));
      setEditNotaId(null);
      setEditNotaTexto("");
      toast.success("Nota actualizada.");
    } finally {
      setGuardandoNota(false);
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()} variant="side" side="right">
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex items-center gap-2.5 px-5 pb-2 pt-5">
          <span className="flex-1 text-[12px] text-[var(--text-3)]">Tarea</span>
          <button
            type="button"
            onClick={onClose}
            className="grid h-[34px] w-[34px] place-items-center rounded-lg text-[var(--text-2)] hover:bg-[var(--surface-soft)]"
            aria-label="Cerrar"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12" />
              <path d="M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8">
          <div className="flex items-start gap-2.5">
            <button
              type="button"
              aria-label="Hecha"
              onClick={() => onToggle(tarea.id)}
              className={cn(
                "mt-1 h-5 w-5 shrink-0 rounded-[6px] border-[1.5px]",
                hecha ? "border-foreground bg-foreground" : "border-[var(--input)] bg-[var(--field)]"
              )}
            />
            <textarea
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              onBlur={guardarTitulo}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  (e.target as HTMLTextAreaElement).blur();
                }
              }}
              rows={2}
              className="min-h-[52px] w-full resize-none bg-transparent text-[22px] font-medium leading-tight tracking-[-0.03em] outline-none"
            />
          </div>

          {tarea.cita?.tipo === "visita" ? <VisitaEnTarea tarea={tarea} parte={parteCita} onVerInmueble={() => tarea.propiedad_id && abrirFicha({ tipo: "propiedad", id: tarea.propiedad_id })} /> : null}

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
            <div>
              <div className="text-[12px] text-[var(--text-3)]">Columna</div>
              <div className="mt-1 flex items-center gap-1.5 text-[13.5px]">
                <span className="h-2 w-2 rounded-full" style={{ background: colMeta?.dot }} />
                {colMeta?.label}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--text-3)]">Vence</div>
              <FechaInput
                value={tarea.vence ?? ""}
                onChange={(vence) =>
                  void onPatch(tarea.id, {
                    vence: vence || null,
                    estado: hecha ? "hecha" : tarea.estado === "esperando" ? "esperando" : "pendiente",
                  })
                }
                className="mt-1 h-9 px-2.5 text-[13.5px]"
              />
            </div>
            <div>
              <div className="text-[12px] text-[var(--text-3)]">Creada por</div>
              <div className="mt-1 flex items-center gap-1.5 text-[13.5px]">
                <AvatarComercial
                  nombre={tarea.creador?.nombre_completo ?? nombreCreador}
                  email={tarea.creador?.email}
                  color={tarea.creador?.color ?? tarea.profiles?.color}
                  size={18}
                />
                {nombreCreador}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--text-3)]">Asignada a</div>
              {comerciales.length > 0 ? (
                <div className="mt-1 flex items-center gap-1.5">
                  <AvatarComercial
                    nombre={tarea.profiles?.nombre_completo ?? nombreAsignado}
                    email={tarea.profiles?.email}
                    color={tarea.profiles?.color}
                    size={18}
                  />
                  <Selector
                    value={tarea.comercial_id}
                    onChange={(e) => void onPatch(tarea.id, { comercial_id: e.target.value })}
                    className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none"
                  >
                    {comerciales.some((c) => c.id === tarea.comercial_id) ? null : (
                      <option value={tarea.comercial_id}>{nombreAsignado}</option>
                    )}
                    {comerciales.map((c) => (
                      <option key={c.id} value={c.id}>
                        {nombreYApellido(c.nombre) || c.nombre}
                      </option>
                    ))}
                  </Selector>
                </div>
              ) : (
                <div className="mt-1 flex items-center gap-1.5 text-[13.5px]">
                  <AvatarComercial
                    nombre={tarea.profiles?.nombre_completo ?? nombreAsignado}
                    email={tarea.profiles?.email}
                    color={tarea.profiles?.color}
                    size={18}
                  />
                  {nombreAsignado}
                </div>
              )}
            </div>
            <div className="col-span-2">
              <div className="text-[12px] text-[var(--text-3)]">Vinculado a</div>
              {destinoPrincipal && vinculo !== "Sin vincular" ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    abrirFicha(destinoPrincipal);
                  }}
                  className="mt-1 flex min-h-11 w-full items-center truncate rounded-[9px] bg-accent-soft px-3 text-left text-[13.5px] font-medium text-accent"
                >
                  {vinculo}
                </button>
              ) : inmuebleCaptacion ? (
                <p className="mt-1 rounded-[9px] bg-accent-soft px-3 py-2 text-[13.5px] font-medium text-accent">{inmuebleCaptacion}</p>
              ) : (
                <p className="mt-1 text-[13.5px] text-[var(--text-2)]">Sin vincular</p>
              )}
            </div>
          </div>

          <div className="mt-8 rounded-[12px] border border-border bg-[var(--surface-soft)] px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                <CalendarDays size={15} className="text-accent" />
                Calendario
              </div>
              {tarea.hora ? (
                <label className="flex items-center gap-2 text-[12.5px] text-[var(--text-2)]">
                  Programada · {venceLargo(tarea.vence)}
                  <TimeInput
                    value={tarea.hora.slice(0, 5)}
                    onChange={(v) => void onPatch(tarea.id, { hora: v || null })}
                    className="h-8 rounded-lg border border-[var(--input)] bg-[var(--surface)] px-2 text-[13px]"
                  />
                </label>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void onPatch(tarea.id, { hora: "12:00", vence: tarea.vence ?? hoy })}
                >
                  Poner hora y añadir
                </Button>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-5">
            <CampoVinculo
              label="Inmueble"
              valor={
                tarea.propiedad_id
                  ? propsOpts.find((p) => p.id === tarea.propiedad_id)?.label || vinculo
                  : inmuebleCaptacion
              }
              onVer={tarea.propiedad_id ? () => abrirFicha({ tipo: "propiedad", id: tarea.propiedad_id! }) : undefined}
            >
              {inmuebleCaptacion ? (
                <div className="mt-1 rounded-[9px] bg-accent-soft px-3 py-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[.07em] text-accent">Captación</div>
                  <p className="mt-0.5 text-[13.5px] font-medium leading-snug">{inmuebleCaptacion}</p>
                </div>
              ) : null}
              <Selector
                value={tarea.propiedad_id ?? ""}
                onChange={(e) =>
                  void onPatch(tarea.id, { propiedad_id: e.target.value || null })
                }
                className="mt-2 flex h-10 w-full rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 text-[13.5px] text-foreground"
              >
                <option value="">{inmuebleCaptacion ? "Sin inmueble del CRM" : "Sin inmueble"}</option>
                {propsOpts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </Selector>
            </CampoVinculo>
            <CampoVinculo
              label="Cliente"
              valor={
                tarea.cliente_id
                  ? cliOpts.find((c) => c.id === tarea.cliente_id)?.label || tarea.clientes?.nombre
                  : null
              }
              telefono={
                tarea.cliente_id
                  ? cliOpts.find((c) => c.id === tarea.cliente_id)?.telefono ||
                    tarea.clientes?.telefono?.trim() ||
                    null
                  : null
              }
              onVer={tarea.cliente_id ? () => abrirFicha({ tipo: "cliente", id: tarea.cliente_id! }) : undefined}
            >
              <Selector
                value={tarea.cliente_id ?? ""}
                onChange={(e) =>
                  void onPatch(tarea.id, { cliente_id: e.target.value || null })
                }
                className="mt-2 flex h-10 w-full rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 text-[13.5px] text-foreground"
              >
                <option value="">Sin cliente</option>
                {cliOpts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.telefono ? `${c.label} · ${c.telefono}` : c.label}
                  </option>
                ))}
              </Selector>
            </CampoVinculo>
            <CampoVinculo
              label="Demanda"
              valor={tarea.demanda_id ? (demOpts.find((d) => d.id === tarea.demanda_id)?.label || tarea.demandas?.tipo_operacion) : null}
              onVer={tarea.demanda_id ? () => abrirFicha({ tipo: "demanda", id: tarea.demanda_id! }) : undefined}
            >
              <Selector
                value={tarea.demanda_id ?? ""}
                onChange={(e) =>
                  void onPatch(tarea.id, { demanda_id: e.target.value || null })
                }
                className="mt-2 flex h-10 w-full rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 text-[13.5px] text-foreground"
              >
                <option value="">Sin demanda</option>
                {demOpts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </Selector>
            </CampoVinculo>
            <CampoVinculo
              label="Parte de visita"
              valor={tarea.parte_visita_id ? (parteOpts.find((p) => p.id === tarea.parte_visita_id)?.label || tarea.partes_visita?.inmueble_direccion) : null}
              onVer={tarea.parte_visita_id ? () => abrirFicha({ tipo: "parte", id: tarea.parte_visita_id! }) : undefined}
            >
              <Selector
                value={tarea.parte_visita_id ?? ""}
                onChange={(e) => {
                  const parte = parteOpts.find((p) => p.id === e.target.value);
                  void onPatch(tarea.id, {
                    parte_visita_id: e.target.value || null,
                    ...(parte?.propiedadId && !tarea.propiedad_id ? { propiedad_id: parte.propiedadId } : {}),
                  });
                }}
                className="mt-2 flex h-10 w-full rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 text-[13.5px] text-foreground"
              >
                <option value="">Sin parte</option>
                {parteOpts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </Selector>
            </CampoVinculo>
            <CampoVinculo
              label="Finca (Catastro)"
              valor={tarea.finca_reference}
              onVer={tarea.finca_reference ? () => abrirFicha({ tipo: "finca", id: tarea.finca_reference! }) : undefined}
            >
              <input
                value={finca}
                onChange={(e) => setFinca(e.target.value)}
                onBlur={() => {
                  const valor = finca.trim() || null;
                  if (valor === (tarea.finca_reference ?? null)) return;
                  void onPatch(tarea.id, { finca_reference: valor });
                }}
                placeholder="Referencia catastral"
                className="mt-2 flex h-10 w-full rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 font-mono text-[12.5px] text-foreground"
              />
            </CampoVinculo>
          </div>

          <div className="mt-8">
            <p className="mb-2 text-[13px] font-semibold text-foreground">Para ahora</p>
            <CampoComentario equipo={comerciales} onEnviar={(texto, mencionados) => void guardarNota(texto, mencionados)} />
            <div className="mb-2 mt-5 text-[12.5px] font-medium text-[var(--text-3)]">Ya guardado</div>
            {tarea.cita?.notas?.trim() && !actividad.some((a) => a.texto.trim() === tarea.cita?.notas?.trim()) ? (
              <p className="mb-3 whitespace-pre-wrap rounded-[10px] bg-[var(--surface-soft)] px-2.5 py-1.5 text-[13px] leading-snug">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-3)]">
                  Sin fecha · nota anterior
                </span>
                {tarea.cita.notas.trim()}
              </p>
            ) : null}
            {actividad.length === 0 && !tarea.cita?.notas?.trim() ? (
              <p className="mb-3 text-[12.5px] text-[var(--text-3)]">Todavía no hay notas. Cada una guarda su día y hora.</p>
            ) : actividad.length > 0 ? (
              <div className="mb-3 space-y-2.5">
                {actividad.map((a) => (
                  <div key={a.id} className="flex gap-2">
                    <AvatarComercial nombre={a.actor?.nombre} color={a.actor?.color} size={22} title={a.actor?.nombre ?? undefined} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="truncate text-[12.5px] font-semibold">
                          {nombreYApellido(a.actor?.nombre) || "Comercial"}
                        </span>
                        <span className="shrink-0 text-[11px] text-[var(--text-3)]">{a.cuando}</span>
                        {editNotaId === a.id ? null : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditNotaId(a.id);
                              setEditNotaTexto(a.texto);
                            }}
                            className="text-[11.5px] font-semibold text-accent hover:underline"
                          >
                            Editar
                          </button>
                        )}
                      </div>
                      {editNotaId === a.id ? (
                        <div className="mt-1 space-y-2">
                          <textarea
                            value={editNotaTexto}
                            onChange={(e) => setEditNotaTexto(e.target.value)}
                            rows={3}
                            className="w-full resize-y rounded-[9px] border border-[var(--input)] bg-[var(--surface)] px-2.5 py-2 text-[13px] outline-none focus:border-accent"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={guardandoNota}
                              onClick={() => {
                                setEditNotaId(null);
                                setEditNotaTexto("");
                              }}
                            >
                              Cancelar
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={!editNotaTexto.trim() || guardandoNota}
                              onClick={() => void guardarEdicionNota(a.id)}
                            >
                              {guardandoNota ? "Guardando…" : "Guardar"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-0.5 rounded-[10px] bg-[var(--surface-soft)] px-2.5 py-1.5 text-[13px] leading-snug">
                          <TextoConMenciones texto={a.texto} equipo={comerciales} />
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[var(--border)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {COLUMNAS_TAREA.filter((c) => c.id !== col).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onMover(tarea.id, item.id)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--input)] bg-[var(--surface)] px-3 text-[12.5px] font-medium hover:border-accent hover:text-accent"
            >
              <span className="h-[7px] w-[7px] rounded-full" style={{ background: item.dot }} />
              Mover a {item.label}
            </button>
          ))}
          {onEliminar ? (
            <button
              type="button"
              onClick={() => setConfirmEliminar(true)}
              className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-[var(--surface)] px-3 text-[12.5px] font-medium text-red-600 hover:bg-red-50"
              aria-label="Eliminar tarea"
            >
              <Trash2 size={14} strokeWidth={2.2} />
              Eliminar
            </button>
          ) : null}
        </div>
      </div>

      <AlertDialog
        open={confirmEliminar}
        onOpenChange={setConfirmEliminar}
        title="¿Eliminar esta tarea?"
        description={
          tarea.hora
            ? "También se quitará del calendario. Esta acción no se puede deshacer."
            : "Esta acción no se puede deshacer."
        }
        confirmLabel={eliminando ? "Eliminando…" : "Eliminar"}
        loading={eliminando}
        variant="destructive"
        onConfirm={async () => {
          if (!onEliminar || eliminando) return;
          setEliminando(true);
          try {
            await onEliminar(tarea.id);
            setConfirmEliminar(false);
          } finally {
            setEliminando(false);
          }
        }}
      />
    </Sheet>
  );
}

function VisitaEnTarea({
  tarea,
  parte,
  onVerInmueble,
}: {
  tarea: TareaDetalle;
  parte: { visitante_nombre: string | null; inmueble_direccion: string | null; agente_nombre: string | null } | null;
  onVerInmueble: () => void;
}) {
  const inmueble = tarea.propiedades;
  const localidad =
    inmueble?.localidad && !inmueble.direccion?.toLowerCase().includes(inmueble.localidad.toLowerCase())
      ? inmueble.localidad
      : null;
  const direccion = [inmueble?.direccion, localidad].filter(Boolean).join(", ");
  const etiqueta = [inmueble?.referencia, inmueble?.titulo || direccion].filter(Boolean).join(" · ");
  const alquiler = inmueble?.tipo_operacion === "alquiler";
  const empieza = tarea.cita?.empieza || (tarea.vence ? `${tarea.vence}T12:00:00` : "");
  const datos = {
    empieza: empieza || diaDeVisita(new Date().toISOString()),
    hoy: diaDeVisita(new Date().toISOString()),
    lugar: tarea.cita?.lugar,
    direccion,
    referencia: inmueble?.referencia,
    titulo: inmueble?.titulo,
    habitaciones: inmueble?.habitaciones,
    metros: inmueble?.superficie_m2,
    precio: alquiler ? inmueble?.precio_alquiler : (inmueble?.precio_venta ?? inmueble?.precio_alquiler),
    alquiler,
    cliente: tarea.clientes?.nombre,
    comercial: tarea.profiles?.nombre_completo,
    parte: parte
      ? { visitante: parte.visitante_nombre, direccion: parte.inmueble_direccion, agente: parte.agente_nombre }
      : null,
  };
  const aviso = textoWhatsappVisitaHoy(datos);
  const parteTexto = textoWhatsappParteVisita(datos);
  const avisoHref = telWhatsApp(tarea.clientes?.telefono, aviso);
  const parteHref = telWhatsApp(tarea.clientes?.telefono, parteTexto);

  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-[12px] border border-border bg-[var(--surface-soft)] px-4 py-3">
        <div className="text-[12px] text-[var(--text-3)]">Inmueble</div>
        {tarea.propiedad_id && etiqueta ? (
          <button type="button" onClick={onVerInmueble} className="mt-1 block w-full text-left">
            <span className="block text-[14px] font-semibold text-accent">{etiqueta}</span>
            {direccion ? <span className="mt-0.5 block text-[13px] text-[var(--text-2)]">{direccion}</span> : null}
          </button>
        ) : (
          <p className="mt-1 text-[13.5px] text-[var(--text-2)]">{tarea.cita?.lugar?.trim() || "Sin inmueble asociado"}</p>
        )}
      </div>
      <div className="rounded-[12px] border border-border px-4 py-3">
        <div className="text-[12px] text-[var(--text-3)]">WhatsApp al cliente</div>
        {tarea.clientes?.telefono?.trim() ? null : (
          <p className="mt-1 text-[12.5px] text-[var(--text-2)]">Este cliente no tiene teléfono.</p>
        )}
        <WhatsappVisita etiqueta="Visita de hoy" texto={aviso} href={avisoHref} />
        <WhatsappVisita etiqueta="Parte de visita" texto={parteTexto} href={parteHref} />
      </div>
    </div>
  );
}

function WhatsappVisita({ etiqueta, texto, href }: { etiqueta: string; texto: string; href: string | null }) {
  const clase = "inline-flex min-h-11 items-center gap-2 rounded-[9px] px-3 text-[13.5px] font-semibold";
  const cuerpo = (
    <>
      <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
      {etiqueta}
    </>
  );
  return (
    <div className="mt-3">
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className={`${clase} bg-[var(--green)] text-[var(--on-green)]`}>
          {cuerpo}
        </a>
      ) : (
        <span className={`${clase} bg-[var(--surface-soft)] text-[var(--text-3)]`}>{cuerpo}</span>
      )}
      <p className="mt-1.5 whitespace-pre-wrap text-[12.5px] leading-relaxed text-[var(--text-2)]">{texto}</p>
    </div>
  );
}

function CampoVinculo({
  label,
  valor,
  telefono,
  onVer,
  children,
}: {
  label: string;
  valor?: string | null;
  telefono?: string | null;
  onVer?: () => void;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="text-[12px] text-[var(--text-3)]">{label}</div>
      {valor && onVer ? (
        <div className="mt-1 flex min-h-11 items-center gap-2 rounded-[9px] bg-accent-soft px-3 text-[13.5px] font-medium text-accent">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onVer();
            }}
            className="min-w-0 flex-1 truncate text-left"
          >
            {valor}
          </button>
          {telefono ? (
            <a
              href={`tel:${telefono}`}
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 tabular-nums underline-offset-2 hover:underline"
            >
              {telefono}
            </a>
          ) : null}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onVer();
            }}
            className="shrink-0 text-[12px]"
          >
            Ver ficha
          </button>
        </div>
      ) : null}
      {children}
    </div>
  );
}
