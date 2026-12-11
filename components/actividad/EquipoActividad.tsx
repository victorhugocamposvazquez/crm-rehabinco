"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { formatoDuracion } from "@/lib/time/replay";
import type { FilaEquipoActividad, PeriodoActividad } from "@/lib/actividad/tipos";
import { ymdMadrid } from "@/lib/actividad/periodos";
import { Sheet } from "@/components/ui/sheet";
import { InformeTrabajoPanel } from "@/components/actividad/InformeTrabajo";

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

export function EquipoActividadPanel() {
  const hoy = useMemo(() => ymdMadrid(), []);
  const [periodo, setPeriodo] = useState<PeriodoActividad>("semana");
  const [fecha, setFecha] = useState(hoy);
  const [filas, setFilas] = useState<FilaEquipoActividad[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [detalle, setDetalle] = useState<FilaEquipoActividad | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ periodo, fecha: anclaPara(periodo, fecha) });
    try {
      const res = await fetch(`/api/actividad/equipo?${qs}`);
      const json = (await res.json()) as { ok?: boolean; error?: string; equipo?: FilaEquipoActividad[] };
      if (!res.ok || !json.ok) {
        setError(json.error || "No se ha podido cargar el equipo.");
        setFilas([]);
      } else {
        setFilas(json.equipo ?? []);
      }
    } catch {
      setError("No se ha podido cargar el equipo.");
      setFilas([]);
    } finally {
      setLoading(false);
    }
  }, [periodo, fecha]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const csvHref = `/api/actividad/equipo?periodo=${periodo}&fecha=${encodeURIComponent(anclaPara(periodo, fecha))}&format=csv`;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Actividad del equipo</h1>
          <p className="mt-1 max-w-2xl text-[13px] text-[var(--text-2)]">
            Horas = fichaje. CRM = pestaña abierta. Acciones = altas/notas/tareas/citas creadas en el
            CRM (sin fichajes). Abre cada perfil en el panel lateral.
          </p>
        </div>
        <a
          href={csvHref}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-[13px] font-semibold"
        >
          <Download size={15} /> CSV
        </a>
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
        />
      </div>

      {loading ? <p className="text-[14px] text-[var(--text-2)]">Cargando…</p> : null}
      {error ? <p className="text-[14px] text-[var(--red)]">{error}</p> : null}

      {!loading && !error ? (
        <div className="overflow-x-auto rounded-[14px] border border-[var(--border)]">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-soft)] text-[var(--text-2)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Persona</th>
                <th className="px-4 py-3 font-semibold" title="Tiempo efectivo según fichaje">
                  Horas fichaje
                </th>
                <th className="px-4 py-3 font-semibold">CRM</th>
                <th className="px-4 py-3 font-semibold">Remoto</th>
                <th className="px-4 py-3 font-semibold" title="Altas y actividad en el CRM, sin fichajes">
                  Acciones CRM
                </th>
                <th className="px-4 py-3 font-semibold">Alertas</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr
                  key={f.userId}
                  className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-soft)]"
                  onClick={() => setDetalle(f)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={{ background: f.color }}
                      >
                        {f.nombre.includes("@")
                          ? f.nombre.split("@")[0]!.slice(0, 2).toUpperCase()
                          : f.nombre
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((p) => p[0]?.toUpperCase() ?? "")
                              .join("")}
                      </span>
                      <div>
                        <div className="font-semibold">{f.nombre}</div>
                        <div className="text-[12px] text-[var(--text-2)]">{f.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatoDuracion(f.efectivasMs)}</td>
                  <td className="px-4 py-3 tabular-nums">{f.minutosCrm} min</td>
                  <td className="px-4 py-3 tabular-nums">{f.remoteDays} d</td>
                  <td className="px-4 py-3 tabular-nums">{f.totalAcciones}</td>
                  <td className="px-4 py-3 tabular-nums">{f.alertas || "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="font-semibold text-[var(--foreground)] underline-offset-2 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetalle(f);
                      }}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filas.length === 0 ? (
            <p className="p-6 text-[14px] text-[var(--text-2)]">No hay perfiles activos.</p>
          ) : null}
        </div>
      ) : null}

      <Sheet
        open={Boolean(detalle)}
        onOpenChange={(open) => !open && setDetalle(null)}
        variant="side"
        side="right"
        showCloseButton
      >
        {detalle ? (
          <div className="flex h-full flex-col overflow-y-auto px-4 pb-8 pt-5 pr-12 min-[820px]:px-6">
            <InformeTrabajoPanel
              userId={detalle.userId}
              titulo={`Actividad de ${detalle.nombre}`}
              compact
              periodoInicial={periodo}
              fechaInicial={fecha}
              perfil={{
                nombre: detalle.nombre,
                role: detalle.role,
                color: detalle.color,
                propio: false,
              }}
            />
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
