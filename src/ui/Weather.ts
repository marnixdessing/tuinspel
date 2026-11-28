import Phaser from 'phaser';
import { BLOSSOM, PARTICLE } from '../config/assets';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import type { Season } from '../config/seasons';

type EmitterConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

const falling: EmitterConfig = {
  x: { min: -20, max: GAME_WIDTH + 20 },
  y: -10,
  lifespan: 9000,
  advance: 9000,
};

const WEATHER: Record<Season, EmitterConfig> = {
  zomer: {
    x: { min: 0, max: GAME_WIDTH },
    y: { min: 80, max: GAME_HEIGHT },
    lifespan: 1600,
    speedY: { min: -12, max: -4 },
    scale: { start: 1.5, end: 0 },
    alpha: { start: 0.9, end: 0 },
    frame: [PALETTE.white, PALETTE.yellow],
    frequency: 260,
  },
  herfst: {
    ...falling,
    speedY: { min: 30, max: 55 },
    speedX: { min: -25, max: 25 },
    scale: { min: 2, max: 3 },
    rotate: { min: 0, max: 360 },
    frame: [PALETTE.orange, PALETTE.red, PALETTE.yellow, PALETTE.woodDark],
    frequency: 380,
  },
  winter: {
    ...falling,
    speedY: { min: 25, max: 50 },
    speedX: { min: -10, max: 10 },
    scale: { min: 1, max: 2 },
    frame: PALETTE.white,
    alpha: 0.9,
    frequency: 90,
  },
  lente: {
    ...falling,
    speedY: { min: 20, max: 40 },
    speedX: { min: 5, max: 30 },
    scale: { min: 1.2, max: 2 },
    rotate: { min: 0, max: 360 },
    frame: [BLOSSOM, PALETTE.white, PALETTE.pink],
    frequency: 420,
  },
};

// Cosmetic only: sparkles, leaves, snow or petals over the garden.
export function addWeather(scene: Phaser.Scene, season: Season) {
  return scene.add.particles(0, 0, PARTICLE, WEATHER[season]).setDepth(40);
}
