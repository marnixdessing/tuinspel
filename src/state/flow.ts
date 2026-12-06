import { PASSWORDS_ENABLED } from '../config/features';
import { ROUND_COUNT, type Progress } from './save';

export type FlowEvent = 'introDone' | 'roundDone' | 'next';
export type FlowScene = 'Title' | 'Round' | 'RoundEnd' | 'Final';

function nextRound(round: number): Progress {
  return round < ROUND_COUNT - 1 ? { version: 1, round: round + 1, phase: 'playing' } : { version: 1, round, phase: 'done' };
}

// Without presents there is no end screen: a finished round goes straight on.
export function advance(progress: Progress, event: FlowEvent, presents = PASSWORDS_ENABLED): Progress {
  const { round, phase } = progress;
  if (phase === 'intro' && event === 'introDone') return { version: 1, round: 0, phase: 'playing' };
  if (phase === 'playing' && event === 'roundDone') return presents ? { version: 1, round, phase: 'end' } : nextRound(round);
  if (phase === 'end' && event === 'next') return nextRound(round);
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
