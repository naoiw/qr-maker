import { create, type QRCode } from "qrcode";

export type QrResult =
  | { status: "empty" }
  | { status: "success"; version: number; size: number; modules: Uint8Array }
  | { status: "too-long" }
  | { status: "error" };

// Model 2 Version 40-L can contain at most 7,089 numeric digits.
// Any other encoding consumes more bits per character.
const MAX_NUMERIC_LENGTH = 7089;

function isCapacityError(error: unknown): boolean {
  return error instanceof Error && (
    error.message.includes("The amount of data is too big to be stored") ||
    error.message.includes("The chosen QR Code version cannot contain")
  );
}

const VERSION_RANGES = [[1, 9], [10, 26], [27, 40]] as const;

function tryCreate(text: string, version: number): QRCode | undefined {
  try {
    return create(text, { version, errorCorrectionLevel: "L" });
  } catch (error) {
    if (isCapacityError(error)) return undefined;
    throw error;
  }
}

// Count-indicator widths change at versions 10 and 27. Search each
// range separately so segmentation is optimized for that range.
function createSmallest(text: string): QRCode | undefined {
  for (const [first, last] of VERSION_RANGES) {
    let best = tryCreate(text, last);
    if (!best) continue;

    let low: number = first;
    let high: number = last;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      const candidate = tryCreate(text, mid);
      if (candidate) {
        best = candidate;
        high = mid;
      } else {
        low = mid + 1;
      }
    }
    return best;
  }
  return undefined;
}

export function generateQr(text: string): QrResult {
  if (text === "") return { status: "empty" };
  if (text.length > MAX_NUMERIC_LENGTH) return { status: "too-long" };

  try {
    const qr = createSmallest(text);
    if (!qr) return { status: "too-long" };
    return {
      status: "success",
      version: qr.version,
      size: qr.modules.size,
      modules: qr.modules.data,
    };
  } catch {
    return { status: "error" };
  }
}
