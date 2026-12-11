import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nombrePerfilVisible } from "./nombre-perfil";

describe("nombrePerfilVisible", () => {
  it("prioriza el nombre completo", () => {
    assert.equal(
      nombrePerfilVisible({ nombre_completo: "  Raquel  ", email: "r@x.com" }),
      "Raquel"
    );
  });

  it("usa el email si no hay nombre", () => {
    assert.equal(
      nombrePerfilVisible({ nombre_completo: null, email: "hugo@admin.com" }),
      "hugo@admin.com"
    );
  });

  it("cae en Sin nombre si no hay nada", () => {
    assert.equal(nombrePerfilVisible({ nombre_completo: "  ", email: null }), "Sin nombre");
  });
});
