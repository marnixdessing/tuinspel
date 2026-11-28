import { describe, expect, it } from 'vitest';
import { NL } from '../i18n/nl';
import { FREE_PLAY, MINIGAME_KEYS, ROUNDS } from './rounds';

describe('rounds', () => {
  it('herfst is harvesting, then planting bulbs', () => {
    expect(ROUNDS.find((r) => r.season === 'herfst')?.minigames).toEqual(['harvest', 'bulbs']);
  });

  it('every round has at least one minigame', () => {
    for (const round of ROUNDS) expect(round.minigames.length).toBeGreaterThan(0);
  });

  it('Marko introduces every minigame that follows another in the same round', () => {
    for (const round of ROUNDS) {
      for (const key of round.minigames.slice(1)) expect(NL.minigame.intro[key]?.length).toBeGreaterThan(0);
    }
  });

  it('every minigame has a hint and a name in the menu', () => {
    for (const key of MINIGAME_KEYS) {
      expect(NL.hints[key]).toBeTruthy();
      expect(NL.menu.games[key]).toBeTruthy();
    }
  });

  it('a minigame played on its own uses the season and spot of its round', () => {
    for (const round of ROUNDS) {
      for (const key of round.minigames) expect(FREE_PLAY[key]).toEqual({ season: round.season, spot: round.spot });
    }
  });

  it('lists every minigame once, in story order', () => {
    const inStory = ROUNDS.flatMap((r) => r.minigames);
    expect(MINIGAME_KEYS.filter((k) => inStory.includes(k))).toEqual(inStory);
    expect(new Set(MINIGAME_KEYS).size).toBe(MINIGAME_KEYS.length);
  });
});
