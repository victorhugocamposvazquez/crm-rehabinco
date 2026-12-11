import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePeriodoActividad, rangoPeriodo } from "./periodos";

describe("periodos actividad", () => {
  it("día usa la ancla", () => {
    const r = rangoPeriodo("dia", "2026-12-10", "2026-12-11");
    assert.equal(r.desde, "2026-12-10");
    assert.equal(r.hasta, "2026-12-10");
  });

  it("semana va de lunes a domingo", () => {
    // 2026-12-10 es jueves
    const r = rangoPeriodo("semana", "2026-12-10", "2026-12-11");
    assert.equal(r.desde, "2026-12-07");
    assert.equal(r.hasta, "2026-12-13");
  });

  it("mes cubre todo el mes", () => {
    const r = rangoPeriodo("mes", "2026-02", "2026-12-11");
    assert.equal(r.desde, "2026-02-01");
    assert.equal(r.hasta, "2026-02-28");
  });

  it("año completo", () => {
    const r = rangoPeriodo("anio", "2026", "2026-12-11");
    assert.equal(r.desde, "2026-01-01");
    assert.equal(r.hasta, "2026-12-31");
  });

  it("parsePeriodo cae en dia", () => {
    assert.equal(parsePeriodoActividad("mes"), "mes");
    assert.equal(parsePeriodoActividad("x"), "dia");
  });
});
