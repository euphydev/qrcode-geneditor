import type { CornerDotType, CornerSquareType, DotType, Options } from 'qr-code-styling';

export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';
export type ExportFormat = 'png' | 'jpeg' | 'webp' | 'svg';

export const ERROR_CORRECTION_OPTIONS: { value: ErrorCorrection; label: string }[] = [
  { value: 'L', label: 'Low' },
  { value: 'M', label: 'Medium' },
  { value: 'Q', label: 'Quartile' },
  { value: 'H', label: 'High' },
];

export const EXPORT_FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'webp', label: 'WEBP' },
  { value: 'svg', label: 'SVG' },
];

export const DOT_STYLES: { value: DotType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dots', label: 'Dots' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy rounded' },
  { value: 'extra-rounded', label: 'Extra rounded' },
];

export const CORNER_SQUARE_STYLES: { value: CornerSquareType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'extra-rounded', label: 'Rounded' },
];

export const CORNER_DOT_STYLES: { value: CornerDotType; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
];

export interface StyleState {
  fgColor: string;
  bgColor: string;
  useGradient: boolean;
  gradientColor: string;
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  logo: string | null;
  logoSize: number;
  errorCorrection: ErrorCorrection;
  size: number;
  margin: number;
}

export const DEFAULT_STYLE: StyleState = {
  fgColor: '#000000',
  bgColor: '#ffffff',
  useGradient: false,
  gradientColor: '#2f5d9f',
  dotType: 'square',
  cornerSquareType: 'square',
  cornerDotType: 'square',
  logo: null,
  logoSize: 0.22,
  errorCorrection: 'H',
  size: 320,
  margin: 2,
};

// qr-code-styling keeps only the low byte of each character, which corrupts
// non-ASCII text. Pass it a binary string holding one UTF-8 byte per character.
function toUtf8BinaryString(value: string): string {
  return Array.from(new TextEncoder().encode(value), (byte) => String.fromCharCode(byte)).join('');
}

export function buildQrOptions(data: string, style: StyleState): Options {
  const dotsOptions: Options['dotsOptions'] = style.useGradient
    ? {
        type: style.dotType,
        gradient: {
          type: 'linear',
          rotation: Math.PI / 4,
          colorStops: [
            { offset: 0, color: style.fgColor },
            { offset: 1, color: style.gradientColor },
          ],
        },
      }
    : { type: style.dotType, color: style.fgColor };

  return {
    type: 'canvas',
    data: toUtf8BinaryString(data),
    width: style.size,
    height: style.size,
    margin: style.margin,
    qrOptions: { errorCorrectionLevel: style.errorCorrection },
    dotsOptions,
    cornersSquareOptions: { type: style.cornerSquareType, color: style.fgColor },
    cornersDotOptions: { type: style.cornerDotType, color: style.fgColor },
    backgroundOptions: { color: style.bgColor },
    ...(style.logo
      ? {
          image: style.logo,
          imageOptions: { hideBackgroundDots: true, imageSize: style.logoSize, margin: 4 },
        }
      : {}),
  };
}
