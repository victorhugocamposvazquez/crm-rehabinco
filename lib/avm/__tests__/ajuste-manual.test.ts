import { describe, expect, it } from "vitest";
import { acotarPct, aplicarAjusteManual, motorDesdeInputs } from "../ajuste-manual";

describe("ajuste manual de valoración", () => {
  it("sube o baja el porcentaje desde el valor del motor", () => {
    const r = aplicarAjusteManual({
      motorMid: 100_000,
      motorLow: 90_000,
      motorHigh: 110_000,
      surfaceM2: 80,
      pct: 10,
    });
    expect(r.valueMid).toBe(110_000);
    expect(r.valueLow).toBe(99_000);
    expect(r.valueHigh).toBe(121_000);
    expect(r.pricePerM2).toBe(1375);
    expect(r.pctEfectivo).toBe(10);
    expect(r.activo).toBe(true);
  });

  it("el precio a mano manda sobre el porcentaje", () => {
    const r = aplicarAjusteManual({
      motorMid: 100_000,
      motorLow: 90_000,
      motorHigh: 110_000,
      surfaceM2: 100,
      pct: 50,
      precio: 80_000,
    });
    expect(r.valueMid).toBe(80_000);
    expect(r.valueLow).toBe(72_000);
    expect(r.pctEfectivo).toBe(-20);
  });

  it("sin motor permite fijar solo el precio", () => {
    const r = aplicarAjusteManual({
      motorMid: 0,
      motorLow: 0,
      motorHigh: 0,
      surfaceM2: 100,
      precio: 85_000,
    });
    expect(r.valueMid).toBe(85_000);
    expect(r.valueLow).toBe(76_500);
    expect(r.valueHigh).toBe(93_500);
    expect(r.pricePerM2).toBe(850);
  });

  it("sin pct ni precio deja el motor", () => {
    const r = aplicarAjusteManual({
      motorMid: 200_000,
      motorLow: 180_000,
      motorHigh: 220_000,
      surfaceM2: 80,
    });
    expect(r.activo).toBe(false);
    expect(r.valueMid).toBe(200_000);
  });

  it("acota el porcentaje", () => {
    expect(acotarPct(200)).toBe(100);
    expect(acotarPct(-80)).toBe(-50);
  });

  it("recupera el motor guardado en inputs", () => {
    const m = motorDesdeInputs(
      { ajusteManual: { motorMid: 100_000, motorLow: 90_000, motorHigh: 110_000, motorPpm2: 1000, pct: 5, precio: null } },
      105_000,
      94_500,
      115_500,
      1050
    );
    expect(m.motorMid).toBe(100_000);
    expect(m.pct).toBe(5);
  });
});
