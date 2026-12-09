"use server";

import { createClient } from "@/lib/supabase/server";
import { aplicarAjusteManual, type AjusteManualGuardado } from "@/lib/avm/ajuste-manual";

type Result =
  | {
      ok: true;
      valueMid: number;
      valueLow: number;
      valueHigh: number;
      pricePerM2: number | null;
      ajusteManual: AjusteManualGuardado | null;
    }
  | { ok: false; error: string };

export async function guardarAjusteManualValoracion(
  id: string,
  cuerpo: { pct: number | null; precio: number | null }
): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Debes iniciar sesión." };

  const { data, error } = await supabase
    .from("avm_valuations")
    .select("id, value_mid, value_low, value_high, price_per_m2, inputs, explanation, deleted_at")
    .eq("id", id)
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data || data.deleted_at) return { ok: false, error: "Valoración no encontrada." };

  const inputs = (data.inputs ?? {}) as Record<string, unknown> & {
    twin?: { builtSurface?: number | null; livingSurface?: number | null };
    ajusteManual?: AjusteManualGuardado | null;
  };
  const previo = inputs.ajusteManual;
  const motorMid =
    previo && typeof previo.motorMid === "number" ? previo.motorMid : Number(data.value_mid) || 0;
  const motorLow =
    previo && typeof previo.motorLow === "number" ? previo.motorLow : Number(data.value_low) || 0;
  const motorHigh =
    previo && typeof previo.motorHigh === "number" ? previo.motorHigh : Number(data.value_high) || 0;
  const motorPpm2 =
    previo && "motorPpm2" in previo
      ? previo.motorPpm2
      : data.price_per_m2 == null
        ? null
        : Number(data.price_per_m2);

  const surface = inputs.twin?.builtSurface ?? inputs.twin?.livingSurface ?? null;
  const pct = cuerpo.pct;
  const precio = cuerpo.precio;
  const aplicado = aplicarAjusteManual({
    motorMid,
    motorLow,
    motorHigh,
    surfaceM2: surface,
    pct,
    precio,
  });

  if (!aplicado.activo && (precio == null || !(precio > 0)) && (pct == null || pct === 0)) {
    // quitar ajuste → restaurar motor
  } else if (!aplicado.activo && motorMid <= 0) {
    return { ok: false, error: "Indica un porcentaje o un precio." };
  }

  const ajusteManual: AjusteManualGuardado | null = aplicado.activo
    ? {
        motorMid,
        motorLow,
        motorHigh,
        motorPpm2,
        pct: precio != null && precio > 0 ? null : pct != null && pct !== 0 ? pct : null,
        precio: precio != null && precio > 0 ? Math.round(precio) : null,
      }
    : null;

  const values = aplicado.activo
    ? aplicado
    : {
        valueMid: Math.round(motorMid),
        valueLow: Math.round(motorLow),
        valueHigh: Math.round(motorHigh),
        pricePerM2: motorPpm2,
      };

  const explanation = Array.isArray(data.explanation) ? [...(data.explanation as string[])] : [];
  const limpia = explanation.filter((l) => !String(l).startsWith("Ajuste manual:"));
  if (ajusteManual) {
    const texto =
      ajusteManual.precio != null
        ? `Ajuste manual: precio fijado en ${ajusteManual.precio.toLocaleString("es-ES")} €.`
        : `Ajuste manual: ${Number(ajusteManual.pct) > 0 ? "+" : ""}${ajusteManual.pct} % sobre el valor del motor (${motorMid.toLocaleString("es-ES")} €).`;
    limpia.push(texto);
  }

  const { error: saveErr } = await supabase
    .from("avm_valuations")
    .update({
      value_mid: values.valueMid,
      value_low: values.valueLow,
      value_high: values.valueHigh,
      price_per_m2: values.pricePerM2,
      inputs: { ...inputs, ajusteManual },
      explanation: limpia,
    })
    .eq("id", id)
    .is("deleted_at", null);
  if (saveErr) return { ok: false, error: saveErr.message };

  return {
    ok: true,
    valueMid: values.valueMid,
    valueLow: values.valueLow,
    valueHigh: values.valueHigh,
    pricePerM2: values.pricePerM2,
    ajusteManual,
  };
}
