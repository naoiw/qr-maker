import test from "node:test";
import assert from "node:assert/strict";
import { pngGeometry, paintQr, downloadQrPng } from "../src/lib/qr-png.ts";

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

test("download uses a local PNG data URL and removes its temporary link", (t) => {
  const calls = [];
  const context = { fillStyle: "", fillRect() {} };
  const canvas = {
    width: 0,
    height: 0,
    getContext(type) { assert.equal(type, "2d"); return context; },
    toDataURL(type) { assert.equal(type, "image/png"); return "data:image/png;base64,AAAA"; },
  };
  const link = {
    href: "",
    download: "",
    click() { calls.push("click"); },
    remove() { calls.push("remove"); },
  };
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: {
      createElement(tag) {
        assert.ok(tag === "canvas" || tag === "a");
        return tag === "canvas" ? canvas : link;
      },
      body: { append(node) { assert.equal(node, link); calls.push("append"); } },
    },
  });
  t.after(() => {
    if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
    else delete globalThis.document;
  });
  downloadQrPng(new Uint8Array(441), 21);
  assert.equal(canvas.width, pngGeometry(21).width);
  assert.equal(canvas.height, canvas.width);
  assert.equal(link.href, "data:image/png;base64,AAAA");
  assert.equal(link.download, "qr-code.png");
  assert.deepEqual(calls, ["append", "click", "remove"]);
});
