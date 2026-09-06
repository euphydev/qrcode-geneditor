import jsQR from 'jsqr';

export type ScanStatus = 'unknown' | 'ok' | 'warn';

export interface ScanResult {
  status: ScanStatus;
  message: string;
}

function relativeLuminance(hex: string): number {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA) + 0.05;
  const l2 = relativeLuminance(hexB) + 0.05;
  return l1 > l2 ? l1 / l2 : l2 / l1;
}

export function validateCanvas(
  canvas: HTMLCanvasElement,
  expectedData: string,
  fgColor: string,
  bgColor: string,
): ScanResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { status: 'warn', message: 'Could not read the preview to verify it.' };
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const decoded = jsQR(imageData.data, canvas.width, canvas.height);

  if (decoded && decoded.data === expectedData) {
    return { status: 'ok', message: 'Verified — scans correctly' };
  }

  if (contrastRatio(fgColor, bgColor) < 3) {
    return { status: 'warn', message: 'Low contrast may prevent scanning' };
  }

  return { status: 'warn', message: 'Could not verify — try a larger size or higher error correction' };
}
