"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { guardarAjusteManualValoracion } from "@/lib/actions/avm-ajuste-manual";
import { acotarPct, aplicarAjusteManual, type AjusteManualGuardado } from "@/lib/avm/ajuste-manual";
import { fmtEuros } from "@/lib/avm/ui/format";

type Props = {
  valuationId: string;
  motorMid: number;
  motorLow: number;
  motorHigh: number;
  surfaceM2: number | null;
  inicial: Pick<AjusteManualGuardado, "pct" | "precio">;
  onAplicado: (valores: {
    valueMid: number;
    valueLow: number;
    valueHigh: number;
    pricePerM2: number | null;
    ajusteManual: AjusteManualGuardado | null;
  }) => void;
};

export function AjusteManualValoracion({
  valuationId,
  motorMid,
  motorLow,
  motorHigh,
  surfaceM2,
  inicial,
  onAplicado,
}: Props) {
  const [pctTexto, setPctTexto] = useState(
    inicial.pct != null && inicial.pct !== 0 ? String(inicial.pct) : ""
  );
  const [precioTexto, setPrecioTexto] = useState(
    inicial.precio != null && inicial.precio > 0 ? String(inicial.precio) : ""
  );
  const [guardando, setGuardando] = useState(false);

  const pct = pctTexto.trim() === "" ? null : Number(pctTexto.replace(",", "."));
  const precio = precioTexto.trim() === "" ? null : Number(precioTexto.replace(/\./g, "").replace(",", "."));

  const preview = useMemo(
    () =>
      aplicarAjusteManual({
        motorMid,
        motorLow,
        motorHigh,
        surfaceM2,
        pct: pct != null && Number.isFinite(pct) ? pct : null,
        precio: precio != null && Number.isFinite(precio) ? precio : null,
      }),
    [motorMid, motorLow, motorHigh, surfaceM2, pct, precio]
  );

  async function guardar(pctVal: number | null, precioVal: number | null) {
    setGuardando(true);
    const res = await guardarAjusteManualValoracion(valuationId, { pct: pctVal, precio: precioVal });
    setGuardando(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    onAplicado({
      valueMid: res.valueMid,
      valueLow: res.valueLow,
      valueHigh: res.valueHigh,
      pricePerM2: res.pricePerM2,
      ajusteManual: res.ajusteManual,
    });
    toast.success(res.ajusteManual ? "Ajuste guardado." : "Ajuste quitado.");
  }

  function moverPct(delta: number) {
    const actual = pct != null && Number.isFinite(pct) ? pct : 0;
    const siguiente = acotarPct(actual + delta);
    setPctTexto(String(siguiente));
    setPrecioTexto("");
  }

  return (
    <section className="rounded-[12px] border border-[var(--border)] bg-[var(--surface)] p-5" data-testid="ajuste-manual">
      <h2 className="mb-1 text-base font-semibold">Ajuste a mano</h2>
      <p className="mb-4 text-[13px] text-[var(--text-3)]">
        Sube o baja un porcentaje, o fija el precio final. El PDF y el informe usarán esa cifra.
        {motorMid > 0 ? (
          <>
            {" "}
            Valor del motor: <span className="tabular-nums text-[var(--foreground)]">{fmtEuros(motorMid)}</span>.
          </>
        ) : (
          <> Sin precio del motor: indica un precio a mano.</>
        )}
      </p>

      <div className="grid gap-4 min-[640px]:grid-cols-2">
        <label className="grid gap-1.5 text-[13px]">
          <span className="font-medium">Porcentaje</span>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="secondary" disabled={guardando || motorMid <= 0} onClick={() => moverPct(-1)}>
              −1 %
            </Button>
            <input
              type="text"
              inputMode="decimal"
              className="h-9 w-full min-w-0 rounded-lg border border-[var(--input)] bg-[var(--field)] px-3 tabular-nums"
              placeholder="0"
              value={pctTexto}
              disabled={guardando || motorMid <= 0}
              onChange={(e) => {
                setPctTexto(e.target.value);
                setPrecioTexto("");
              }}
            />
            <span className="shrink-0 text-[var(--text-3)]">%</span>
            <Button type="button" size="sm" variant="secondary" disabled={guardando || motorMid <= 0} onClick={() => moverPct(1)}>
              +1 %
            </Button>
          </div>
        </label>

        <label className="grid gap-1.5 text-[13px]">
          <span className="font-medium">Precio a mano</span>
          <div className="flex items-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              className="h-9 w-full min-w-0 rounded-lg border border-[var(--input)] bg-[var(--field)] px-3 tabular-nums"
              placeholder="85000"
              value={precioTexto}
              disabled={guardando}
              onChange={(e) => {
                setPrecioTexto(e.target.value);
                setPctTexto("");
              }}
            />
            <span className="shrink-0 text-[var(--text-3)]">€</span>
          </div>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p className="text-[13px] text-[var(--text-3)]">
          Quedaría en{" "}
          <span className="font-semibold tabular-nums text-[var(--foreground)]">
            {preview.valueMid > 0 ? fmtEuros(preview.valueMid) : "—"}
          </span>
          {preview.pctEfectivo != null ? (
            <>
              {" "}
              ({preview.pctEfectivo > 0 ? "+" : ""}
              {preview.pctEfectivo} %)
            </>
          ) : null}
        </p>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={guardando}
            onClick={() => {
              setPctTexto("");
              setPrecioTexto("");
              void guardar(null, null);
            }}
          >
            Quitar ajuste
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={guardando || (!preview.activo && motorMid <= 0)}
            onClick={() =>
              void guardar(
                precio != null && Number.isFinite(precio) && precio > 0
                  ? null
                  : pct != null && Number.isFinite(pct)
                    ? acotarPct(pct)
                    : null,
                precio != null && Number.isFinite(precio) && precio > 0 ? Math.round(precio) : null
              )
            }
          >
            {guardando ? "Guardando…" : "Aplicar"}
          </Button>
        </div>
      </div>
    </section>
  );
}
