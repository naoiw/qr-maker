import test from "node:test";
import assert from "node:assert/strict";
import { createStructureExample, structureRegion, STRUCTURE_SIZE, LEVELS, makeLessonQr, utf8Bytes } from "../src/education/model.ts";

test("Version 2 teaching regions match reserved modules in the generated matrix", () => {
  const qr = createStructureExample();
  assert.equal(qr.version, 2);
  assert.equal(qr.modules.size, STRUCTURE_SIZE);
  for (let row = 0; row < STRUCTURE_SIZE; row++) {
    for (let col = 0; col < STRUCTURE_SIZE; col++) {
      assert.equal(structureRegion(row, col) !== "data", Boolean(qr.modules.isReserved(row, col)), `cell ${row},${col}`);
    }
  }
  assert.equal(structureRegion(0, 0), "finder");
  assert.equal(structureRegion(6, 12), "timing");
  assert.equal(structureRegion(18, 18), "alignment");
  assert.equal(structureRegion(8, 8), "format");
  assert.equal(structureRegion(-1, 0), "quiet");
  assert.equal(structureRegion(25, 0), "quiet");
});

test("learning demo changes real QR version with correction level", () => {
  const text = "https://naoiw.github.io/qr-maker/";
  const low = makeLessonQr(text, "L");
  const high = makeLessonQr(text, "H");
  assert.ok(high.version > low.version);
  assert.equal(makeLessonQr("", "L"), null);
  for (const { id } of LEVELS) {
    assert.ok(makeLessonQr("😀".repeat(100), id).modules.size > 0);
  }
});

test("UTF-8 sample bytes are correct", () => {
  assert.deepEqual(Array.from(utf8Bytes("Aあ")), [0x41, 0xe3, 0x81, 0x82]);
});
