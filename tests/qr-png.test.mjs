import test from "node:test";
import assert from "node:assert/strict";
import { pngGeometry, paintQr } from "../src/lib/qr-png.ts";

test("PNG resolution is at least 512px with whole-pixel modules", () => {
  for (let version = 1; version <= 40; version++) {
    const size = 21 + 4 * (version - 1);
    const { scale, width } = pngGeometry(size);
    assert.ok(Number.isInteger(scale));
    assert.ok(width >= 512);
    assert.equal(width, (size + 8) * scale);
  }
});

test("PNG paint preserves matrix and four-module white margin", () => {
  const calls = [];
  const context = {
    fillStyle: "",
    fillRect(...args) { calls.push([this.fillStyle, ...args]); },
  };
  const width = paintQr(context, Uint8Array.from([1, 0, 0, 1]), 2);
  const { scale } = pngGeometry(2);
  assert.deepEqual(calls, [
    ["#fff", 0, 0, width, width],
    ["#000", 4 * scale, 4 * scale, scale, scale],
    ["#000", 5 * scale, 5 * scale, scale, scale],
  ]);
});
