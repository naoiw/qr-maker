export const QUIET_ZONE = 4;

export function qrSymbolSize(size: number): number {
  return size + QUIET_ZONE * 2;
}

// Draw consecutive dark modules as horizontal rectangles in one SVG path.
export function qrPath(modules: Uint8Array, size: number): string {
  const parts: string[] = [];
  for (let row = 0; row < size; row++) {
    let col = 0;
    while (col < size) {
      if (!modules[row * size + col]) {
        col++;
        continue;
      }
      const start = col;
      while (col < size && modules[row * size + col]) col++;
      const width = col - start;
      parts.push(`M${start + QUIET_ZONE} ${row + QUIET_ZONE}h${width}v1h-${width}z`);
    }
  }
  return parts.join("");
}
