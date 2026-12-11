import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { totalAcciones } from "./acciones";
import { CONTADORES_CERO } from "./tipos";

describe("totalAcciones", () => {
  it("no suma fichajes ni tareas_hechas", () => {
    const c = {
      ...CONTADORES_CERO,
      contactos: 2,
      notas: 3,
      tareas_creadas: 1,
      tareas_hechas: 9,
      tareas_comentarios: 4,
      fichajes: 20,
    };
    assert.equal(totalAcciones(c), 2 + 3 + 1 + 4);
  });
});
