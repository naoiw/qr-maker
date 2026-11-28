import { QUIET_ZONE, qrSymbolSize } from "./qr-render.ts";

const MIN_IMAGE_SIZE = 512;

export function pngGeometry(size: number) {
  const totalModules = qrSymbolSize(size);
  const scale = Math.ceil(MIN_IMAGE_SIZE / totalModules);
  return { scale, width: totalModules * scale };
}

export function paintQr(
  context: Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">,
  modules: Uint8Array,
  size: number,
): number {
  const { scale, width } = pngGeometry(size);
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, width);
  context.fillStyle = "#000";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (modules[row * size + col]) {
        context.fillRect((col + QUIET_ZONE) * scale, (row + QUIET_ZONE) * scale, scale, scale);
      }
    }
  }
  return width;
}

export function downloadQrPng(modules: Uint8Array, size: number): void {
  const canvas = document.createElement("canvas");
  const { width } = pngGeometry(size);
  canvas.width = width;
  canvas.height = width;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  paintQr(context, modules, size);
  const url = canvas.toDataURL("image/png");
  if (!url.startsWith("data:image/png;base64,")) throw new Error("PNG encoding failed");

  // Keep the download synchronous so mobile browsers retain user activation.
  const link = document.createElement("a");
  link.href = url;
  link.download = "qr-code.png";
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
}
