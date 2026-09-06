import { useState } from 'react';
import type { HistoryEntry, Preset } from '@/lib/qr/history';
import { Group } from './ui';

export function HistoryStrip({
  entries,
  onRestore,
  onClear,
}: {
  entries: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
  onClear: () => void;
}) {
  if (entries.length === 0) return null;

  return (
    <div className="mt-4 border-t border-line pt-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-ink">Recent</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-ink-dim transition-colors hover:text-accent"
        >
          Clear
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {entries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onRestore(entry)}
            title={entry.payload}
            className="flex h-16 w-16 shrink-0 items-center justify-center border border-line bg-paper-raised p-1 transition-colors hover:border-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={entry.thumbnail} alt="" className="max-h-full max-w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function PresetsPanel({
  presets,
  onApply,
  onSave,
  onDelete,
}: {
  presets: Preset[];
  onApply: (preset: Preset) => void;
  onSave: (name: string) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState('');

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
    setName('');
  };

  return (
    <Group title="Presets">
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSave()}
          placeholder="Preset name"
          className="w-full border border-line bg-paper-raised px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-dim focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSave}
          disabled={!name.trim()}
          className="shrink-0 border border-ink px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:border-line disabled:text-ink-dim"
        >
          Save
        </button>
      </div>
      {presets.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <div key={preset.id} className="flex items-center border border-line text-xs">
              <button
                type="button"
                onClick={() => onApply(preset)}
                className="px-2 py-1 text-ink transition-colors hover:text-accent"
              >
                {preset.name}
              </button>
              <button
                type="button"
                onClick={() => onDelete(preset.id)}
                aria-label={`Delete preset ${preset.name}`}
                className="border-l border-line px-2 py-1 text-ink-dim transition-colors hover:text-accent"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </Group>
  );
}
