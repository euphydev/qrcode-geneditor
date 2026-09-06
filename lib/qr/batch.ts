import JSZip from 'jszip';
import QRCodeStyling from 'qr-code-styling';
import { buildQrOptions, type ExportFormat, type StyleState } from './style';

export function parseBatchLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function generateBatchZip(
  lines: string[],
  style: StyleState,
  format: ExportFormat,
): Promise<Blob> {
  const zip = new JSZip();
  const extension = format === 'jpeg' ? 'jpg' : format;

  for (let i = 0; i < lines.length; i += 1) {
    const instance = new QRCodeStyling(buildQrOptions(lines[i], style));
    const raw = await instance.getRawData(format);
    if (raw) {
      zip.file(`qr-${String(i + 1).padStart(3, '0')}.${extension}`, raw as Blob);
    }
  }

  return zip.generateAsync({ type: 'blob' });
}
