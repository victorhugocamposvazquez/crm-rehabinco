import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { inmuebleAvisableAMarketing, textoAvisoInmuebleNuevo } from "./avisar-inmueble";

describe("aviso de inmueble nuevo", () => {
  it("avisa salvo que esté marcado como no publicable en redes", () => {
    assert.equal(inmuebleAvisableAMarketing(true), true);
    assert.equal(inmuebleAvisableAMarketing(undefined), true);
    assert.equal(inmuebleAvisableAMarketing(false), false);
  });

  it("el texto nombra la referencia y el inmueble", () => {
    const aviso = textoAvisoInmuebleNuevo({
      referencia: "RHB-14",
      titulo: "Ático en Monte Alto",
      direccion: "Rúa Real 12",
    });
    assert.equal(aviso.titulo, "Nuevo inmueble");
    assert.equal(aviso.cuerpo, "RHB-14 · Ático en Monte Alto");
  });
});