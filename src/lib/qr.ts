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

// Count-indicator widths change at versions 10 and 27. Try the smallest
// range first so segmentation optimized for a larger range cannot cause
// us to overlook a smaller fitting symbol.
function createSmallest(text: string): QRCode {
  for (const version of [9, 26, 40]) {
    let upper: QRCode;
    try {
      upper = create(text, { version, errorCorrectionLevel: "L" });
    } catch (error) {
      if (!isCapacityError(error)) throw error;
      continue;
    }
    let low = version === 9 ? 1 : version === 26 ? 10 : 27;
    let high = version;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      try {
        upper = create(text, { version: mid, errorCorrectionLevel: "L" });
        high = mid;
      } catch (error) {
        if (!isCapacityError(error)) throw error;
        low = mid + 1;
      }
    }
    return upper;
  }
  throw new Error("The amount of data is too big to be stored in a QR Code");
}

export function generateQr(text: string): QrResult {
  if (text === "") return { status: "empty" };
  if (text.length > MAX_NUMERIC_LENGTH) return { status: "too-long" };

  try {
    const qr = createSmallest(text);
    return {
      status: "success",
      version: qr.version,
      size: qr.modules.size,
      modules: qr.modules.data,
    };
  } catch (error) {
    return { status: isCapacityError(error) ? "too-long" : "error" };
  }
}
