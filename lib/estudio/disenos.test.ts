import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { portadaDeArchivos } from "./disenos";

describe("portada de un diseño guardado", () => {
  it("prefiere el post vertical y, si no hay, la primera imagen", () => {
    assert.equal(portadaDeArchivos({ story: "a/story.png", feed: "a/feed.png" }), "a/feed.png");
    assert.equal(portadaDeArchivos({ pieza_0: "a/pieza-0.png" }), "a/pieza-0.png");
    assert.equal(portadaDeArchivos({}), null);
    assert.equal(portadaDeArchivos(null), null);
  });
});
