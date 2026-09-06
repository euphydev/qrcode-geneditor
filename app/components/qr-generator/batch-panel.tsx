import { useState } from 'react';
import { generateBatchZip, parseBatchLines } from '@/lib/qr/batch';
import { EXPORT_FORMATS, type ExportFormat, type StyleState } from '@/lib/qr/style';
import { Field, Segmented, TextareaField } from './ui';

export function BatchPanel({ style }: { style: StyleState }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [format, setFormat] = useState<ExportFormat>('png');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const lines = parseBatchLines(text);

  const handleGenerate = async () => {
    if (lines.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const blob = await generateBatchZip(lines, style, format);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'qrcodes.zip';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Batch generation failed', err);
      setError('Batch generation failed. Check your input and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-line pt-6">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-sm font-medium text-ink"
      >
        Batch generation
        <span className="font-mono text-ink-dim">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="mt-4 flex flex-col gap-4">
          <TextareaField
            label={`Content — one per line${lines.length ? ` (${lines.length})` : ''}`}
            value={text}
            onChange={setText}
            rows={5}
            placeholder={'https://example.com/ticket/1\nhttps://example.com/ticket/2'}
          />
          <Field label="Format">
            <Segmented options={EXPORT_FORMATS} value={format} onChange={setFormat} />
          </Field>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={lines.length === 0 || busy}
            className="w-full border border-ink bg-ink py-2.5 text-sm font-medium text-paper transition-colors hover:border-accent hover:bg-accent disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-ink-dim"
          >
            {busy ? 'Generating…' : `Download ${lines.length || ''} as .zip`}
          </button>
          {error && <p className="text-sm text-accent">{error}</p>}
          <p className="text-xs text-ink-dim">
            Uses the current Appearance, Shape, Output, and Dimensions settings for every code.
          </p>
        </div>
      )}
    </div>
  );
}
