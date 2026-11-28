import type Phaser from 'phaser';
import type { Season } from '../config/seasons';

export interface MinigameContext {
  scene: Phaser.Scene;
  season: Season;
  setHint(text: string): void;
  complete(): void;
}

export interface Minigame {
  start(): void;
}

export type MinigameClass = new (ctx: MinigameContext) => Minigame;
