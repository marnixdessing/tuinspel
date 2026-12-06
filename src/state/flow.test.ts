import { describe, expect, it } from 'vitest';
import { ROUNDS } from '../config/rounds';
import { advance, sceneFor } from './flow';
import { ROUND_COUNT, type Progress } from './save';

const at = (round: number, phase: Progress['phase']): Progress => ({ version: 1, round, phase });

describe('advance', () => {
  it('starts round 1 after the intro', () => {
    expect(advance(at(0, 'intro'), 'introDone')).toEqual(at(0, 'playing'));
  });

  it('shows the end screen when a round is done', () => {
    expect(advance(at(2, 'playing'), 'roundDone', true)).toEqual(at(2, 'end'));
  });

  it('goes to the next round from the end screen', () => {
    expect(advance(at(0, 'end'), 'next')).toEqual(at(1, 'playing'));
  });

  it('finishes the game after the last end screen', () => {
    expect(advance(at(ROUND_COUNT - 1, 'end'), 'next')).toEqual(at(ROUND_COUNT - 1, 'done'));
  });

  it('ignores events that do not fit the phase', () => {
    expect(advance(at(1, 'end'), 'roundDone')).toEqual(at(1, 'end'));
    expect(advance(at(1, 'playing'), 'next')).toEqual(at(1, 'playing'));
    expect(advance(at(3, 'done'), 'next')).toEqual(at(3, 'done'));
  });

  it('skips the end screen without presents', () => {
    expect(advance(at(0, 'playing'), 'roundDone', false)).toEqual(at(1, 'playing'));
    expect(advance(at(ROUND_COUNT - 1, 'playing'), 'roundDone', false)).toEqual(at(ROUND_COUNT - 1, 'done'));
  });

  it('walks through the whole game without presents', () => {
    let progress = advance(at(0, 'intro'), 'introDone', false);
    for (let i = 0; i < ROUND_COUNT; i++) progress = advance(progress, 'roundDone', false);
    expect(progress.phase).toBe('done');
  });

  it('walks through the whole game', () => {
    let progress = at(0, 'intro');
    progress = advance(progress, 'introDone');
    for (let i = 0; i < ROUND_COUNT; i++) {
      progress = advance(advance(progress, 'roundDone', true), 'next');
    }
    expect(progress.phase).toBe('done');
  });
});

describe('sceneFor', () => {
  it.each([
    ['intro', 'Title'],
    ['playing', 'Round'],
    ['end', 'RoundEnd'],
    ['done', 'Final'],
  ] as const)('%s resumes in %s', (phase, scene) => {
    expect(sceneFor(at(1, phase))).toBe(scene);
  });
});

describe('rounds config', () => {
  it('has one round per present, in season order', () => {
    expect(ROUNDS).toHaveLength(ROUND_COUNT);
    expect(ROUNDS.map((r) => r.season)).toEqual(['zomer', 'herfst', 'winter', 'lente']);
  });

  it('plays each minigame where it belongs in the garden', () => {
    expect(ROUNDS.map((r) => r.spot)).toEqual(['moestuin', 'moestuin', 'schuurtje', 'tree']);
  });
});
