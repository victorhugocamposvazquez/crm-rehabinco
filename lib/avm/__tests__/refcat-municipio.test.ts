import { describe, expect, it } from "vitest";
import { municipioIneDesdeRefcat } from "../refcat-municipio";

describe("municipioIneDesdeRefcat", () => {
  it("saca el INE de una referencia rústica", () => {
    expect(municipioIneDesdeRefcat("27013A047000200001TI")).toBe("27013");
  });

  it("no confunde una urbana con municipio", () => {
    expect(municipioIneDesdeRefcat("8018007NJ4081N0007LP")).toBeNull();
    expect(municipioIneDesdeRefcat("8525011NJ4082S0007IS")).toBeNull();
  });

  it("ignora vacío", () => {
    expect(municipioIneDesdeRefcat(null)).toBeNull();
    expect(municipioIneDesdeRefcat("")).toBeNull();
  });
});
