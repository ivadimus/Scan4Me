// Tiny persisted settings (JSON file).
import { File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';

import { DEFAULT_FILTER, type FilterId } from './filters';

export type Settings = { defaultFilter: FilterId; pageSize: 'A4' | 'Letter' };

const DEFAULTS: Settings = { defaultFilter: DEFAULT_FILTER, pageSize: 'A4' };
const file = () => new File(Paths.document, '.data', 'settings.json');

let state: Settings | null = null;
const listeners = new Set<() => void>();

function read(): Settings {
  if (state) return state;
  try {
    const f = file();
    state = f.exists ? { ...DEFAULTS, ...JSON.parse(f.textSync()) } : DEFAULTS;
  } catch {
    state = DEFAULTS;
  }
  return state!;
}

export function getSettings() {
  return read();
}

export function updateSettings(patch: Partial<Settings>) {
  state = { ...read(), ...patch };
  try {
    const f = file();
    if (!f.exists) f.create({ intermediates: true });
    f.write(JSON.stringify(state));
  } catch (e) {
    console.warn('settings save failed', e);
  }
  listeners.forEach((l) => l());
}

export function useSettings(): Settings {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
  );
}
