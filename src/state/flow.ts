import { ROUND_COUNT, type Progress } from './save';

export type FlowEvent = 'introDone' | 'roundDone' | 'next';
export type FlowScene = 'Title' | 'Round' | 'RoundEnd' | 'Final';

export function advance(progress: Progress, event: FlowEvent): Progress {
  const { round, phase } = progress;
  if (phase === 'intro' && event === 'introDone') return { version: 1, round: 0, phase: 'playing' };
  if (phase === 'playing' && event === 'roundDone') return { version: 1, round, phase: 'end' };
  if (phase === 'end' && event === 'next') {
    return round < ROUND_COUNT - 1
      ? { version: 1, round: round + 1, phase: 'playing' }
      : { version: 1, round, phase: 'done' };
  }
  return progress;
}

export function sceneFor(progress: Progress): FlowScene {
  switch (progress.phase) {
    case 'intro':
      return 'Title';
    case 'playing':
      return 'Round';
    case 'end':
      return 'RoundEnd';
    case 'done':
      return 'Final';
  }
}
