"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { formatoDuracion } from "@/lib/time/replay";
import { etiquetasContadores } from "@/lib/actividad/acciones";
import type { InformeTrabajo as Informe, PeriodoActividad } from "@/lib/actividad/tipos";
import { ymdMadrid } from "@/lib/actividad/periodos";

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

export function InformeTrabajoPanel({
  userId,
  titulo,
  enlaceEquipo,
}: {
  userId?: string;
  titulo?: string;
  enlaceEquipo?: boolean;
}) {
  const hoy = useMemo(() => ymdMadrid(), []);
  const [periodo, setPeriodo] = useState<PeriodoActividad>("dia");
  const [fecha, setFecha] = useState(hoy);
  const [informe, setInforme] = useState<Informe | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">{titulo ?? "Mi actividad"}</h1>
          <p className="mt-1 max-w-2xl text-[13px] text-[var(--text-2)]">
            Jornada, teletrabajo y uso del CRM. Se registra la pestaña abierta; no otras apps.
          </p>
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
            {informe.nombre} · {informe.desde}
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

          <section className="grid gap-4 min-[820px]:grid-cols-3">
            <Bloque titulo="Jornada">
              <Dato label="Efectivas" value={formatoDuracion(informe.jornada.efectivasMs)} />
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
                  Sin señales de pestaña en este periodo. En días anteriores al arranque del
                  registro solo se recuperan fichaje y acciones del CRM.
                </p>
              ) : null}
            </Bloque>
            <Bloque titulo="Uso del CRM">
              <Dato label="Total acciones" value={String(informe.totalAcciones)} />
              {etiquetasContadores()
                .filter((c) => informe.acciones[c.key] > 0)
                .slice(0, 8)
                .map((c) => (
                  <Dato key={c.key} label={c.label} value={String(informe.acciones[c.key])} />
                ))}
              {informe.totalAcciones === 0 ? (
                <p className="text-[13px] text-[var(--text-2)]">Sin acciones en este periodo.</p>
              ) : null}
            </Bloque>
          </section>

          {periodo === "dia" && informe.timeline.length > 0 ? (
            <section className="rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="mb-3 text-[15px] font-semibold">Timeline del día</h2>
              <ul className="space-y-2">
                {informe.timeline.map((ev, i) => (
                  <li key={`${ev.at}-${i}`} className="flex gap-3 text-[13px]">
                    <span className="w-12 shrink-0 tabular-nums text-[var(--text-2)]">{hora(ev.at)}</span>
                    <span className="font-semibold">{ev.etiqueta}</span>
                    {ev.detalle ? <span className="truncate text-[var(--text-2)]">{ev.detalle}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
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
