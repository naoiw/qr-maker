import test from "node:test";
import assert from "node:assert/strict";
import { qrPath, QUIET_ZONE, qrSymbolSize } from "../src/lib/qr-render.ts";

test("SVG path preserves modules and four-module quiet zone", () => {
  assert.equal(QUIET_ZONE, 4);
  assert.equal(qrPath(Uint8Array.from([1, 1, 0, 1]), 2), "M4 4h2v1h-2zM5 5h1v1h-1z");
  assert.equal(qrPath(new Uint8Array(4), 2), "");
});

test("preview dimensions include a quiet zone on every side", () => {
  assert.equal(qrSymbolSize(21), 29);
  assert.equal(qrSymbolSize(177), 185);
});
