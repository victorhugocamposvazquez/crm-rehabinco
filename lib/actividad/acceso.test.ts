import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  puedeVerActividadEquipo,
  puedeVerActividadPropia,
  resolverActividadAcceso,
} from "./acceso";
import { hrefsConPermisos, rutaPermitida } from "@/lib/auth/permisos";

describe("actividad acceso por perfil", () => {
  it("superadmin siempre equipo", () => {
    assert.equal(resolverActividadAcceso("superadmin", "ninguno"), "equipo");
    assert.equal(puedeVerActividadEquipo(resolverActividadAcceso("superadmin", null)), true);
  });

  it("admin puede quedar en ninguno", () => {
    assert.equal(resolverActividadAcceso("admin", "ninguno"), "ninguno");
    assert.equal(puedeVerActividadPropia("ninguno"), false);
    assert.equal(puedeVerActividadEquipo("ninguno"), false);
  });

  it("bloquea rutas según acceso", () => {
    assert.equal(rutaPermitida("/actividad", "admin", null, "ninguno"), false);
    assert.equal(rutaPermitida("/equipo/actividad", "admin", null, "ninguno"), false);
    assert.equal(rutaPermitida("/actividad", "admin", null, "propia"), true);
    assert.equal(rutaPermitida("/equipo/actividad", "admin", null, "propia"), false);
    assert.equal(rutaPermitida("/equipo/actividad", "admin", null, "equipo"), true);
  });

  it("oculta hrefs de nav", () => {
    const ninguno = hrefsConPermisos("admin", "desktop", null, "ninguno");
    assert.equal(ninguno.includes("/actividad"), false);
    assert.equal(ninguno.includes("/equipo/actividad"), false);
    const propia = hrefsConPermisos("admin", "desktop", null, "propia");
    assert.equal(propia.includes("/actividad"), true);
    assert.equal(propia.includes("/equipo/actividad"), false);
    const equipo = hrefsConPermisos("admin", "desktop", null, "equipo");
    assert.equal(equipo.includes("/equipo/actividad"), true);
  });

  it("settings actividad solo superadmin", () => {
    assert.equal(rutaPermitida("/settings/actividad", "admin", null, "equipo"), false);
    assert.equal(rutaPermitida("/settings/actividad", "superadmin", null, "equipo"), true);
  });
});
