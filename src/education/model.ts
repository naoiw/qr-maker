import { create } from "qrcode";

export const STRUCTURE_VERSION = 2;
export const STRUCTURE_SIZE = 25;

export const REGIONS = [
  { id: "finder", label: "位置検出パターン", color: "#2563eb", description: "3つの7×7の目印とその分離パターン。位置・向きの検出に使う。" },
  { id: "timing", label: "タイミングパターン", color: "#0f766e", description: "交互に並ぶ白黒セル。セル間隔や行・列の座標を特定する。" },
  { id: "alignment", label: "位置合わせパターン", color: "#9333ea", description: "Version 2以降に配置される5×5の目印。画像のひずみ補正に役立つ。" },
  { id: "format", label: "形式情報・固定セル", color: "#b45309", description: "形式情報は誤り訂正レベルとマスク番号を示す。固定の黒セルもここに分類している。" },
  { id: "data", label: "データ領域", color: "#475569", description: "データ・誤り訂正コードワードと余りビットを配置する領域。マスク処理の対象。" },
  { id: "quiet", label: "クワイエットゾーン", color: "#be185d", description: "周囲の4セル幅以上の余白。背景との境界を明確にする。" },
] as const;

export type Region = typeof REGIONS[number]["id"];

export function structureRegion(row: number, col: number): Region {
  const size = STRUCTURE_SIZE;
  if (row < 0 || col < 0 || row >= size || col >= size) return "quiet";
  if ((row < 8 && col < 8) || (row < 8 && col >= size - 8) || (row >= size - 8 && col < 8)) return "finder";
  if (row === 6 || col === 6) return "timing";
  if (row >= 16 && row <= 20 && col >= 16 && col <= 20) return "alignment";
  if ((col === 8 && (row <= 8 || row >= size - 8)) ||
      (row === 8 && (col <= 8 || col >= size - 8))) return "format";
  return "data";
}

export function createStructureExample() {
  return create("HELLO WORLD", { version: STRUCTURE_VERSION, errorCorrectionLevel: "L", maskPattern: 0 });
}

export const LEVELS = [
  { id: "L", recovery: 7 },
  { id: "M", recovery: 15 },
  { id: "Q", recovery: 25 },
  { id: "H", recovery: 30 },
] as const;

export type Level = typeof LEVELS[number]["id"];

export function makeLessonQr(text: string, level: Level) {
  return text === "" ? null : create(text, { errorCorrectionLevel: level });
}

export function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}
