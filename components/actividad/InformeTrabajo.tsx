"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { formatoDuracion } from "@/lib/time/replay";
import { etiquetasContadores } from "@/lib/actividad/acciones";
import type { InformeTrabajo as Informe, PeriodoActividad } from "@/lib/actividad/tipos";
import { ymdMadrid } from "@/lib/actividad/periodos";
import { parseRole, roleLabel } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

export type PerfilInforme = {
  nombre: string;
  role?: string;
  color?: string;
  propio?: boolean;
};

const PERIODOS: Array<{ id: PeriodoActividad; label: string }> = [
  { id: "dia", label: "Día" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mes" },
  { id: "anio", label: "Año" },
];

function anclaPara(periodo: PeriodoActividad, fecha: string): string {
  if (periodo === "mes") return fecha.slice(0, 7);
  if (periodo === "anio") return fecha.slice(0, 4);
  return fecha;
}

function hora(iso: string) {
  return new Date(iso).toLocaleTimeString("es-ES", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fechaHora(iso: string) {
  return new Date(iso).toLocaleString("es-ES", {
    timeZone: "Europe/Madrid",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function InformeTrabajoPanel({
  userId,
  titulo,
  enlaceEquipo,
  compact,
  periodoInicial = "semana",
  fechaInicial,
  perfil,
}: {
  userId?: string;
  titulo?: string;
  enlaceEquipo?: boolean;
  compact?: boolean;
  periodoInicial?: PeriodoActividad;
  fechaInicial?: string;
  perfil?: PerfilInforme;
}) {
  const hoy = useMemo(() => ymdMadrid(), []);
  const [periodo, setPeriodo] = useState<PeriodoActividad>(periodoInicial);
  const [fecha, setFecha] = useState(fechaInicial ?? hoy);
  const [informe, setInforme] = useState<Informe | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [mostrarCeros, setMostrarCeros] = useState(false);

  useEffect(() => {
    setPeriodo(periodoInicial);
  }, [periodoInicial]);

  useEffect(() => {
    if (fechaInicial) setFecha(fechaInicial);
  }, [fechaInicial]);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({
      periodo,
      fecha: anclaPara(periodo, fecha),
    });
    if (userId) qs.set("userId", userId);
    try {
      const res = await fetch(`/api/actividad/informe?${qs}`);
      const json = (await res.json()) as { ok?: boolean; error?: string; informe?: Informe };
      if (!res.ok || !json.ok || !json.informe) {
        setError(json.error || "No se ha podido cargar el informe.");
        setInforme(null);
      } else {
        setInforme(json.informe);
      }
    } catch {
      setError("No se ha podido cargar el informe.");
      setInforme(null);
    } finally {
      setLoading(false);
    }
  }, [periodo, fecha, userId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const csvHref = useMemo(() => {
    const qs = new URLSearchParams({
      periodo,
      fecha: anclaPara(periodo, fecha),
      format: "csv",
    });
    if (userId) qs.set("userId", userId);
    return `/api/actividad/informe?${qs}`;
  }, [periodo, fecha, userId]);

  const contadores = etiquetasContadores();
  const visibles = mostrarCeros
    ? contadores
    : contadores.filter((c) => (informe?.acciones[c.key] ?? 0) > 0);

  const nombrePerfil = informe?.nombre || perfil?.nombre || "Perfil";
  const rolePerfil = informe?.role || perfil?.role || "";
  const colorPerfil = informe?.color || perfil?.color || "#3A6A82";
  const propio = informe?.propio ?? perfil?.propio ?? !userId;
  const etiqueta =
    informe?.etiquetaPerfil ||
    (propio ? `Tu perfil · ${nombrePerfil}` : `Estás viendo el perfil de ${nombrePerfil}`);
  const iniciales = nombrePerfil
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className={cn("w-full space-y-6", compact ? "max-w-none" : "mx-auto max-w-5xl")}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className={cn("font-semibold tracking-tight", compact ? "text-[18px]" : "text-[22px]")}>
            {titulo ?? (propio ? "Mi actividad" : `Actividad de ${nombrePerfil}`)}
          </h1>
          {!compact ? (
            <p className="mt-1 max-w-2xl text-[13px] text-[var(--text-2)]">
              Jornada, teletrabajo, formularios, guardados y uso del CRM. Se registra la pestaña abierta; no otras apps.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {enlaceEquipo ? (
            <Link
              href="/equipo/actividad"
              className="inline-flex h-9 items-center rounded-lg border border-[var(--border)] px-3 text-[13px] font-semibold"
            >
              Equipo
            </Link>
          ) : null}
          <a
            href={csvHref}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-[13px] font-semibold"
          >
            <Download size={15} /> CSV
          </a>
        </div>
      </header>

      <div
        className={cn(
          "flex items-center gap-3 rounded-[14px] border px-4 py-3",
          propio
            ? "border-[var(--border)] bg-[var(--surface)]"
            : "border-[var(--accent)]/35 bg-[var(--accent-soft,rgba(58,106,130,.08))]"
        )}
      >
        <span
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
          style={{ background: colorPerfil }}
          aria-hidden
        >
          {iniciales || "?"}
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-2)]">
            {propio ? "Perfil en pantalla" : "Perfil que estás viendo"}
          </p>
          <p className="truncate text-[16px] font-semibold leading-tight">{nombrePerfil}</p>
          <p className="text-[13px] text-[var(--text-2)]">
            {roleLabel(parseRole(rolePerfil))}
            {propio ? " · eres tú" : " · informe de otra persona"}
          </p>
          <p className="mt-0.5 text-[12px] font-medium text-[var(--foreground)]">{etiqueta}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {PERIODOS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriodo(p.id)}
            className={`h-9 rounded-full px-3 text-[13px] font-semibold ${
              periodo === p.id
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border border-[var(--border)] text-[var(--text-2)]"
            }`}
          >
            {p.label}
          </button>
        ))}
        <input
          type={periodo === "anio" ? "number" : periodo === "mes" ? "month" : "date"}
          value={periodo === "mes" ? fecha.slice(0, 7) : periodo === "anio" ? fecha.slice(0, 4) : fecha}
          onChange={(e) => {
            const v = e.target.value;
            if (periodo === "mes") setFecha(`${v}-01`);
            else if (periodo === "anio") setFecha(`${v}-01-01`);
            else setFecha(v);
          }}
          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px]"
          min={periodo === "anio" ? 2020 : undefined}
          max={periodo === "anio" ? 2100 : undefined}
        />
      </div>

      {loading ? <p className="text-[14px] text-[var(--text-2)]">Cargando…</p> : null}
      {error ? <p className="text-[14px] text-[var(--red)]">{error}</p> : null}

      {informe ? (
        <>
          <p className="text-[12px] text-[var(--text-2)]">
            Periodo {informe.desde}
            {informe.hasta !== informe.desde ? ` → ${informe.hasta}` : ""} · {informe.avisoPrivacidad}
          </p>

          {informe.alertas.length > 0 ? (
            <ul className="space-y-2 rounded-[14px] border border-[var(--amber)]/40 bg-[var(--amber-bg,rgba(242,198,109,.08))] p-4">
              {informe.alertas.map((a, i) => (
                <li key={`${a.codigo}-${i}`} className="text-[13px] font-medium text-[var(--foreground)]">
                  {a.mensaje}
                </li>
              ))}
            </ul>
          ) : null}

          <section className={cn("grid gap-4", compact ? "grid-cols-1" : "min-[820px]:grid-cols-3")}>
            <Bloque titulo="Fichaje">
              <Dato label="Horas fichaje" value={formatoDuracion(informe.jornada.efectivasMs)} />
              <Dato label="Previstas" value={formatoDuracion(informe.jornada.previstasMs)} />
              <Dato label="Pausas" value={formatoDuracion(informe.jornada.pausaMs)} />
              <Dato label="Teletrabajo" value={`${informe.jornada.remoteDays} d`} />
              <Dato label="Oficina" value={`${informe.jornada.officeDays} d`} />
              <Dato label="Días con fichaje" value={String(informe.jornada.daysWithWork)} />
            </Bloque>
            <Bloque titulo="Sesión CRM">
              <Dato label="Minutos activos" value={String(informe.sesion.minutosActivos)} />
              <Dato label="Sesiones" value={String(informe.sesion.sesiones)} />
              <Dato label="Señales" value={String(informe.sesion.heartbeats)} />
              <Dato
                label="Primera"
                value={informe.sesion.primeraAt ? hora(informe.sesion.primeraAt) : "—"}
              />
              <Dato
                label="Última"
                value={informe.sesion.ultimaAt ? hora(informe.sesion.ultimaAt) : "—"}
              />
              {informe.sesion.heartbeats === 0 ? (
                <p className="mt-2 text-[12px] text-[var(--text-2)]">
                  Sin señales de pestaña en este periodo. En días anteriores al arranque del registro solo se
                  recuperan fichaje y acciones del CRM.
                </p>
              ) : null}
            </Bloque>
            <Bloque titulo="Uso del CRM">
              <Dato label="Total acciones CRM" value={String(informe.totalAcciones)} />
              <p className="pt-1 text-[12px] text-[var(--text-2)]">
                Altas, notas, tareas, citas creadas, formularios y guardados. No incluye fichajes
                (van en Horas fichaje).
              </p>
            </Bloque>
          </section>

          <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">Detalle de acciones</h2>
              <button
                type="button"
                onClick={() => setMostrarCeros((v) => !v)}
                className="text-[12px] font-semibold text-[var(--text-2)] underline-offset-2 hover:underline"
              >
                {mostrarCeros ? "Ocultar ceros" : "Mostrar todas las métricas"}
              </button>
            </div>
            {visibles.length === 0 ? (
              <p className="text-[13px] text-[var(--text-2)]">
                Sin acciones en este periodo. Prueba semana/mes, o trabaja en el CRM: a partir de ahora se
                registran formularios, guardados y navegación.
              </p>
            ) : (
              <dl className="grid gap-2 min-[520px]:grid-cols-2">
                {visibles.map((c) => (
                  <Dato key={c.key} label={c.label} value={String(informe.acciones[c.key])} />
                ))}
              </dl>
            )}
          </section>

          {informe.timeline.length > 0 ? (
            <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="mb-3 text-[15px] font-semibold">
                {periodo === "dia" ? "Timeline del día" : "Timeline reciente"}
              </h2>
              <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
                {informe.timeline.map((ev, i) => (
                  <li key={`${ev.at}-${i}`} className="flex gap-3 text-[13px]">
                    <span className="w-[4.5rem] shrink-0 tabular-nums text-[var(--text-2)]">
                      {periodo === "dia" ? hora(ev.at) : fechaHora(ev.at)}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 font-semibold",
                        ev.tipo === "formulario" || ev.tipo === "guardado" ? "text-[var(--accent)]" : ""
                      )}
                    >
                      {ev.etiqueta}
                    </span>
                    {ev.detalle ? <span className="truncate text-[var(--text-2)]">{ev.detalle}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="mb-2 text-[15px] font-semibold">Timeline</h2>
              <p className="text-[13px] text-[var(--text-2)]">
                Aún no hay eventos en este periodo. Al usar el CRM aparecerán fichajes, formularios, guardados
                y actividad registrada.
              </p>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <h2 className="mb-3 text-[15px] font-semibold">{titulo}</h2>
      <dl className="space-y-2">{children}</dl>
    </section>
  );
}

function Dato({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[13px]">
      <dt className="text-[var(--text-2)]">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
