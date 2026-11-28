import test from "node:test";
import assert from "node:assert/strict";
import { create } from "qrcode";
import { generateQr } from "../src/lib/qr.ts";

test("empty input", () => {
  assert.deepEqual(generateQr(""), { status: "empty" });
});

test("short text fits version 1", () => {
  const result = generateQr("hello");
  assert.equal(result.status, "success");
  assert.equal(result.version, 1);
  assert.equal(result.size, 21);
  assert.equal(result.modules.length, 441);
});

test("numeric, alphanumeric, Unicode, URL, whitespace and newlines", () => {
  for (const input of ["123456", "HELLO WORLD", "日本語", "😀", "https://example.com", "  ", "a\nb", " 日本語 😀 "]) {
    const result = generateQr(input);
    assert.equal(result.status, "success", input);
    const expected = create(input, { version: result.version, errorCorrectionLevel: "L" });
    assert.deepEqual(result.modules, expected.modules.data, input);
  }
});

test("chooses the smallest fitting version", () => {
  for (const input of ["a".repeat(18), "a".repeat(300), "a".repeat(1500)]) {
    const result = generateQr(input);
    assert.equal(result.status, "success");
    assert.ok(result.version > 1);
    assert.throws(() => create(input, { version: result.version - 1, errorCorrectionLevel: "L" }));
  }
});

test("capacity boundaries depend on encoding", () => {
  for (const [symbol, limit] of [["1", 7089], ["A", 4296], ["a", 2953]]) {
    const result = generateQr(symbol.repeat(limit));
    assert.equal(result.status, "success", symbol);
    assert.equal(result.version, 40);
    assert.deepEqual(generateQr(symbol.repeat(limit + 1)), { status: "too-long" });
  }
  assert.deepEqual(generateQr("😀".repeat(1000)), { status: "too-long" });
});
