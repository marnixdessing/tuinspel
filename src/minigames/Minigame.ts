import type Phaser from 'phaser';
import type { Season } from '../config/seasons';

export interface MinigameContext {
  scene: Phaser.Scene;
  season: Season;
  setHint(text: string): void;
  // Marko says something in the middle of the minigame.
  say(lines: string[], done: () => void): void;
  complete(): void;
}

export interface Minigame {
  start(): void;
}

export type MinigameClass = new (ctx: MinigameContext) => Minigame;
