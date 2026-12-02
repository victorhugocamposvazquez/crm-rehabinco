import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { telWhatsApp } from "@/lib/ui/estados-vista";
import { textoWhatsappParteVisita, textoWhatsappVisitaHoy } from "./whatsapp-visita";

const base = {
  empieza: "2026-12-02T11:00:00+01:00",
  hoy: "2026-12-02",
  lugar: "Rúa Real 12, A Coruña",
  referencia: "RHB-14",
  titulo: "Ático en Monte Alto",
  habitaciones: 3,
  metros: 98,
  precio: 250000,
  cliente: "Ana Pérez",
  comercial: "Iris Seoane",
};

describe("whatsapp de la visita", () => {
  it("el aviso de hoy nombra Rehabinco y el lugar", () => {
    const texto = textoWhatsappVisitaHoy(base);
    assert.match(texto, /visita hoy/);
    assert.match(texto, /Somos de Rehabinco/);
    assert.match(texto, /Rúa Real 12/);
  });

  it("si la visita no es hoy, usa la fecha", () => {
    const texto = textoWhatsappVisitaHoy({ ...base, empieza: "2026-12-03T11:00:00+01:00" });
    assert.match(texto, /el 3 de diciembre/);
    assert.equal(texto.includes("visita hoy"), false);
  });

  it("sin lugar escrito usa la dirección del inmueble", () => {
    const texto = textoWhatsappVisitaHoy({ ...base, lugar: "  ", direccion: "Panaderas 13" });
    assert.match(texto, /Panaderas 13/);
  });

  it("el parte sale de la vivienda, la dirección y quién fue con el comercial", () => {
    const texto = textoWhatsappParteVisita(base);
    assert.match(texto, /^Parte de visita/);
    assert.match(texto, /Vivienda: RHB-14 Ático en Monte Alto/);
    assert.match(texto, /Dirección: Rúa Real 12, A Coruña/);
    assert.match(texto, /3 hab\. · 98 m² · 250.000 €/);
    assert.match(texto, /Ha visitado Ana Pérez con Iris Seoane/);
  });

  it("si ya hay parte, manda el visitante, la dirección y el agente del parte", () => {
    const texto = textoWhatsappParteVisita({
      ...base,
      parte: { visitante: "Luis Gómez", direccion: "Calle Nova 4", agente: "Hugo Campos" },
    });
    assert.match(texto, /Dirección: Calle Nova 4/);
    assert.match(texto, /Ha visitado Luis Gómez con Hugo Campos/);
    assert.equal(texto.includes("Ana Pérez"), false);
  });

  it("el enlace lleva el texto al teléfono del cliente", () => {
    const href = telWhatsApp("664859306", textoWhatsappVisitaHoy(base));
    assert.ok(href?.startsWith("https://wa.me/34664859306?text="));
    assert.match(decodeURIComponent(href ?? ""), /visita hoy/);
  });
});
