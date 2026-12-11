import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  debeAceptarHeartbeat,
  minutosDesdeHeartbeats,
  normalizarPath,
  remotoSinSesionReciente,
  sesionesDesdeHeartbeats,
} from "./heartbeat";

describe("heartbeat actividad", () => {
  it("normaliza path", () => {
    assert.equal(normalizarPath("/tareas?x=1"), "/tareas");
    assert.equal(normalizarPath("malo"), "/");
  });

  it("estima minutos con pings cada minuto", () => {
    const base = Date.parse("2026-12-10T09:00:00+01:00");
    const beats = Array.from({ length: 5 }, (_, i) => ({
      at: new Date(base + i * 60_000).toISOString(),
      focused: true,
    }));
    assert.equal(minutosDesdeHeartbeats(beats), 5);
  });

  it("cuenta sesiones con huecos largos", () => {
    const beats = [
      { at: "2026-12-10T09:00:00.000Z", focused: true },
      { at: "2026-12-10T09:05:00.000Z", focused: true },
      { at: "2026-12-10T12:00:00.000Z", focused: true },
    ];
    assert.equal(sesionesDesdeHeartbeats(beats), 2);
  });

  it("throttle de 60s", () => {
    assert.equal(debeAceptarHeartbeat(null), true);
    assert.equal(debeAceptarHeartbeat(new Date(Date.now() - 10_000).toISOString(), Date.now()), false);
    assert.equal(debeAceptarHeartbeat(new Date(Date.now() - 61_000).toISOString(), Date.now()), true);
  });

  it("detecta remoto sin sesión", () => {
    assert.equal(remotoSinSesionReciente([], "2026-12-10T12:00:00.000Z"), true);
    assert.equal(
      remotoSinSesionReciente(
        [{ at: "2026-12-10T11:50:00.000Z", focused: true }],
        "2026-12-10T12:00:00.000Z"
      ),
      false
    );
  });
});
