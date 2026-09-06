'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import {
  buildPayload,
  DEFAULT_FIELDS,
  type ContentFields,
  type ContentType,
} from '@/lib/qr/content';
import {
  DEFAULT_STYLE,
  ERROR_CORRECTION_OPTIONS,
  EXPORT_FORMATS,
  buildQrOptions,
  type ExportFormat,
  type StyleState,
} from '@/lib/qr/style';
import { validateCanvas, type ScanResult } from '@/lib/qr/validate';
import {
  clearHistory,
  deletePreset,
  loadHistory,
  loadPresets,
  pushHistory,
  savePreset,
  type HistoryEntry,
  type Preset,
} from '@/lib/qr/history';
import { ContentForm } from './content-form';
import { StylePanel } from './style-panel';
import { HistoryStrip, PresetsPanel } from './history-panel';
import { BatchPanel } from './batch-panel';
import { CropMarks, Field, Group, Segmented, SliderField, Stat } from './ui';

function makeThumbnail(source: HTMLCanvasElement): string {
  const small = document.createElement('canvas');
  small.width = 96;
  small.height = 96;
  const ctx = small.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(source, 0, 0, 96, 96);
  return small.toDataURL('image/png');
}

export default function QRPage() {
  const [contentType, setContentType] = useState<ContentType>('text');
  const [fieldsByType, setFieldsByType] = useState<ContentFields>(DEFAULT_FIELDS);
  const [style, setStyle] = useState<StyleState>(DEFAULT_STYLE);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [quality, setQuality] = useState(0.8);
  const [scanResult, setScanResult] = useState<ScanResult>({ status: 'unknown', message: '' });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<QRCodeStyling | null>(null);

  const payload = useMemo(
    () => buildPayload(contentType, fieldsByType[contentType]),
    [contentType, fieldsByType],
  );

  useEffect(() => {
    setHistory(loadHistory());
    setPresets(loadPresets());
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!payload.trim()) {
      container.innerHTML = '';
      instanceRef.current = null;
      setScanResult({ status: 'unknown', message: '' });
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const instance = new QRCodeStyling(buildQrOptions(payload, style));
        await instance.getRawData('png');
        if (cancelled) return;
        container.innerHTML = '';
        instance.append(container);
        instanceRef.current = instance;
        const canvas = container.querySelector('canvas');
        if (canvas) {
          setScanResult(validateCanvas(canvas, payload, style.fgColor, style.bgColor));
        }
      } catch (err) {
        console.error('Error generating QR code', err);
        if (!cancelled) {
          setScanResult({ status: 'warn', message: 'Could not generate a code for this content.' });
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [payload, style]);

  const updateFields = <T extends ContentType>(type: T, patch: Partial<ContentFields[T]>) => {
    setFieldsByType((prev) => ({ ...prev, [type]: { ...prev[type], ...patch } }));
  };

  const updateStyle = (patch: Partial<StyleState>) => {
    setStyle((prev) => ({ ...prev, ...patch }));
  };

  const handleDownload = async () => {
    const container = containerRef.current;
    const instance = instanceRef.current;
    if (!payload || !container || !instance) return;

    let blob: Blob | null;
    let filename: string;

    if (format === 'svg') {
      blob = (await instance.getRawData('svg')) as Blob | null;
      filename = 'qrcode.svg';
    } else {
      const canvas = container.querySelector('canvas');
      if (!canvas) return;
      const mime = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, mime, format === 'png' ? undefined : quality);
      });
      filename = `qrcode.${format === 'jpeg' ? 'jpg' : format}`;
    }

    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    const canvas = container.querySelector('canvas');
    const thumbnail = canvas ? makeThumbnail(canvas) : '';
    setHistory(
      pushHistory({ contentType, fields: fieldsByType[contentType], payload, style, thumbnail }),
    );
  };

  const handleRestore = (entry: HistoryEntry) => {
    setContentType(entry.contentType);
    setFieldsByType((prev) => ({ ...prev, [entry.contentType]: entry.fields }));
    setStyle(entry.style);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10 sm:px-10">
      <header className="mb-10 flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            QR Code Editor
          </h1>
          <p className="mt-1 text-sm text-ink-dim">
            Generate and style a QR code, live, right in your browser.
          </p>
        </div>
        <a
          href="https://github.com/euphydev/qrcode-geneditor"
          target="_blank"
          rel="noreferrer"
          className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap pt-1 text-sm text-ink-dim transition-colors hover:text-accent"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/star.svg"
            alt=""
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-45"
          />
          Star on GitHub
        </a>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-10 md:grid-cols-2">
        <section className="flex flex-col">
          <div className="relative aspect-square w-full border border-line bg-paper-raised p-8">
            <CropMarks />
            <div
              ref={containerRef}
              className="flex h-full w-full items-center justify-center [&>canvas]:h-auto [&>canvas]:max-h-full [&>canvas]:w-auto [&>canvas]:max-w-full [&>canvas]:[image-rendering:pixelated] [&>svg]:h-auto [&>svg]:max-h-full [&>svg]:w-auto [&>svg]:max-w-full"
            />
            {!payload.trim() && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div
                    className="h-28 w-28 border border-dashed border-line"
                    style={{
                      backgroundImage: 'radial-gradient(var(--line) 1px, transparent 1px)',
                      backgroundSize: '8px 8px',
                    }}
                  />
                  <p className="max-w-[16rem] text-sm text-ink-dim">
                    Your QR code will appear here once you enter some content.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-3 divide-x divide-line border border-line font-mono text-xs">
            <Stat label="Size" value={`${style.size}×${style.size}`} />
            <Stat label="Format" value={EXPORT_FORMATS.find((o) => o.value === format)?.label ?? ''} />
            <Stat label="ECC" value={style.errorCorrection} />
          </div>

          <div
            className={`mt-2 flex items-center gap-2 border border-line px-3 py-2 font-mono text-xs ${
              scanResult.status === 'ok'
                ? 'text-ok'
                : scanResult.status === 'warn'
                  ? 'text-warn'
                  : 'text-ink-dim'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                scanResult.status === 'ok'
                  ? 'bg-ok'
                  : scanResult.status === 'warn'
                    ? 'bg-warn'
                    : 'bg-line'
              }`}
            />
            {scanResult.message || 'Enter content to verify scannability'}
          </div>

          <button
            onClick={handleDownload}
            disabled={!payload.trim()}
            className="mt-4 w-full border border-ink bg-ink py-2.5 text-sm font-medium text-paper transition-colors hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink-dim"
          >
            Download image
          </button>

          <HistoryStrip
            entries={history}
            onRestore={handleRestore}
            onClear={() => setHistory(clearHistory())}
          />
        </section>

        <section className="flex flex-col gap-8">
          <ContentForm
            contentType={contentType}
            fields={fieldsByType[contentType]}
            onContentTypeChange={setContentType}
            onFieldChange={updateFields}
          />

          <StylePanel style={style} onChange={updateStyle} />

          <Group title="Output">
            <Field label="Error correction">
              <Segmented
                options={ERROR_CORRECTION_OPTIONS}
                value={style.errorCorrection}
                onChange={(v) => updateStyle({ errorCorrection: v })}
              />
            </Field>
            <Field label="File format">
              <Segmented options={EXPORT_FORMATS} value={format} onChange={setFormat} />
            </Field>
            {(format === 'jpeg' || format === 'webp') && (
              <SliderField
                label="Quality"
                value={quality}
                min={0.1}
                max={1}
                step={0.1}
                display={quality.toFixed(1)}
                onChange={setQuality}
              />
            )}
          </Group>

          <Group title="Dimensions">
            <SliderField
              label="Size"
              value={style.size}
              min={128}
              max={1024}
              step={32}
              display={`${style.size}px`}
              onChange={(v) => updateStyle({ size: v })}
            />
            <SliderField
              label="Margin"
              value={style.margin}
              min={0}
              max={10}
              step={1}
              display={`${style.margin}`}
              onChange={(v) => updateStyle({ margin: v })}
            />
          </Group>

          <PresetsPanel
            presets={presets}
            onApply={(preset) => setStyle(preset.style)}
            onSave={(name) => setPresets(savePreset(name, style))}
            onDelete={(id) => setPresets(deletePreset(id))}
          />
        </section>
      </div>

      <BatchPanel style={style} />
    </div>
  );
}
