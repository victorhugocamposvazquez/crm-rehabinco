import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { diasEnRango } from "./periodos";

describe("backfill rango", () => {
  it("genera días inclusive", () => {
    const dias = diasEnRango("2026-12-01", "2026-12-03");
    assert.deepEqual(dias, ["2026-12-01", "2026-12-02", "2026-12-03"]);
  });
});
