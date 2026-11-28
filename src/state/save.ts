export const SAVE_KEY = 'tuinspel-save';
export const ROUND_COUNT = 4;

export const PHASES = ['intro', 'playing', 'end', 'done'] as const;
export type Phase = (typeof PHASES)[number];

export interface Progress {
  version: 1;
  round: number;
  phase: Phase;
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function initialProgress(): Progress {
  return { version: 1, round: 0, phase: 'intro' };
}

function isRound(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < ROUND_COUNT;
}

function parseProgress(raw: string | null): Progress {
  if (raw === null) return initialProgress();
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return initialProgress();
    const { version, round, phase } = data as Record<string, unknown>;
    if (version !== 1 || !isRound(round) || !PHASES.includes(phase as Phase)) return initialProgress();
    return { version, round, phase: phase as Phase };
  } catch {
    return initialProgress();
  }
}

// Storage can throw (private browsing, blocked site data). The game must keep
// running without it, so every access is guarded.
export function loadProgress(storage: StorageLike): Progress {
  try {
    return parseProgress(storage.getItem(SAVE_KEY));
  } catch {
    return initialProgress();
  }
}

export function saveProgress(storage: StorageLike, progress: Progress): void {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Progress just won't survive a refresh.
  }
}

export function resetProgress(storage: StorageLike): void {
  try {
    storage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function progressFromUrl(search: string): Progress | null {
  const value = new URLSearchParams(search).get('round');
  if (value === null || !/^\d+$/.test(value)) return null;
  const round = Number(value) - 1;
  return isRound(round) ? { version: 1, round, phase: 'playing' } : null;
}
