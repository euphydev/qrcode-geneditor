import type { ContentFields, ContentType } from './content';
import type { StyleState } from './style';

export interface HistoryEntry {
  id: string;
  timestamp: number;
  contentType: ContentType;
  fields: ContentFields[ContentType];
  payload: string;
  style: StyleState;
  thumbnail: string;
}

export interface Preset {
  id: string;
  name: string;
  style: StyleState;
}

const HISTORY_KEY = 'qr-editor:history';
const PRESETS_KEY = 'qr-editor:presets';
const HISTORY_LIMIT = 12;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — history/presets are a convenience, not critical.
  }
}

export function loadHistory(): HistoryEntry[] {
  return readJson<HistoryEntry[]>(HISTORY_KEY, []);
}

export function pushHistory(entry: Omit<HistoryEntry, 'id' | 'timestamp'>): HistoryEntry[] {
  const existing = loadHistory().filter((h) => h.payload !== entry.payload);
  const next = [
    { ...entry, id: crypto.randomUUID(), timestamp: Date.now() },
    ...existing,
  ].slice(0, HISTORY_LIMIT);
  writeJson(HISTORY_KEY, next);
  return next;
}

export function clearHistory(): HistoryEntry[] {
  writeJson(HISTORY_KEY, []);
  return [];
}

export function loadPresets(): Preset[] {
  return readJson<Preset[]>(PRESETS_KEY, []);
}

export function savePreset(name: string, style: StyleState): Preset[] {
  const next = [...loadPresets(), { id: crypto.randomUUID(), name, style }];
  writeJson(PRESETS_KEY, next);
  return next;
}

export function deletePreset(id: string): Preset[] {
  const next = loadPresets().filter((p) => p.id !== id);
  writeJson(PRESETS_KEY, next);
  return next;
}
