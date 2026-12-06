import { PASSWORDS_ENABLED } from '../config/features';
import { advance, type FlowEvent } from './flow';
import { loadProgress, progressFromUrl, resetProgress, saveProgress, type Progress, type StorageLike } from './save';

const memory = new Map<string, string>();
const fallback: StorageLike = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
};

function storage(): StorageLike {
  try {
    return window.localStorage ?? fallback;
  } catch {
    return fallback;
  }
}

let current: Progress = progressFromUrl(window.location.search) ?? loadProgress(storage());
// A save from a build with presents can stop on an end screen this build has no passwords for.
if (!PASSWORDS_ENABLED && current.phase === 'end') current = advance(current, 'next');
saveProgress(storage(), current);

export function progress(): Progress {
  return current;
}

export function dispatch(event: FlowEvent): Progress {
  current = advance(current, event);
  saveProgress(storage(), current);
  return current;
}

export function reset(): Progress {
  resetProgress(storage());
  current = loadProgress(storage());
  return current;
}
