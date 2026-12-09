export type AjusteManualGuardado = {
  motorMid: number;
  motorLow: number;
  motorHigh: number;
  motorPpm2: number | null;
  pct: number | null;
  precio: number | null;
};

export type AjusteManualAplicado = {
  valueMid: number;
  valueLow: number;
  valueHigh: number;
  pricePerM2: number | null;
  pctEfectivo: number | null;
  activo: boolean;
};

const PCT_MIN = -50;
const PCT_MAX = 100;

export function acotarPct(pct: number): number {
  if (!Number.isFinite(pct)) return 0;
  return Math.min(PCT_MAX, Math.max(PCT_MIN, Math.round(pct * 10) / 10));
}

export function aplicarAjusteManual(input: {
  motorMid: number;
  motorLow: number;
  motorHigh: number;
  surfaceM2?: number | null;
  pct?: number | null;
  precio?: number | null;
}): AjusteManualAplicado {
  const motorMid = Number(input.motorMid) || 0;
  const motorLow = Number(input.motorLow) || 0;
  const motorHigh = Number(input.motorHigh) || 0;
  const surface = input.surfaceM2 != null && input.surfaceM2 > 0 ? input.surfaceM2 : null;
  const precio =
    input.precio != null && Number.isFinite(input.precio) && input.precio > 0 ? Math.round(input.precio) : null;
  const pct =
    input.pct != null && Number.isFinite(input.pct) && input.pct !== 0 ? acotarPct(input.pct) : null;

  if (precio == null && pct == null) {
    return {
      valueMid: Math.round(motorMid),
      valueLow: Math.round(motorLow),
      valueHigh: Math.round(motorHigh),
      pricePerM2: surface && motorMid > 0 ? Math.round(motorMid / surface) : null,
      pctEfectivo: null,
      activo: false,
    };
  }

  let valueMid: number;
  let factor: number;

  if (precio != null) {
    valueMid = precio;
    factor = motorMid > 0 ? precio / motorMid : 1;
  } else {
    factor = 1 + (pct as number) / 100;
    valueMid = Math.round(motorMid * factor);
  }

  let valueLow: number;
  let valueHigh: number;
  if (motorMid > 0) {
    valueLow = Math.round(motorLow * factor);
    valueHigh = Math.round(motorHigh * factor);
  } else {
    valueLow = Math.round(valueMid * 0.9);
    valueHigh = Math.round(valueMid * 1.1);
  }
  if (valueLow > valueMid) valueLow = valueMid;
  if (valueHigh < valueMid) valueHigh = valueMid;

  const pctEfectivo = motorMid > 0 ? Math.round(((valueMid / motorMid) - 1) * 1000) / 10 : null;

  return {
    valueMid,
    valueLow,
    valueHigh,
    pricePerM2: surface ? Math.round(valueMid / surface) : null,
    pctEfectivo,
    activo: true,
  };
}

export function motorDesdeInputs(
  inputs: { ajusteManual?: Partial<AjusteManualGuardado> | null } | null | undefined,
  valueMid: number,
  valueLow: number,
  valueHigh: number,
  pricePerM2: number | null
): Pick<AjusteManualGuardado, "motorMid" | "motorLow" | "motorHigh" | "motorPpm2" | "pct" | "precio"> {
  const a = inputs?.ajusteManual;
  if (a && typeof a.motorMid === "number" && Number.isFinite(a.motorMid)) {
    return {
      motorMid: a.motorMid,
      motorLow: typeof a.motorLow === "number" ? a.motorLow : a.motorMid,
      motorHigh: typeof a.motorHigh === "number" ? a.motorHigh : a.motorMid,
      motorPpm2: a.motorPpm2 ?? null,
      pct: a.pct ?? null,
      precio: a.precio ?? null,
    };
  }
  return {
    motorMid: valueMid,
    motorLow: valueLow,
    motorHigh: valueHigh,
    motorPpm2: pricePerM2,
    pct: null,
    precio: null,
  };
}
