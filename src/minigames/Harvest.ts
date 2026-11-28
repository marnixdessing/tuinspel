import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { tile } from '../ui/Garden';
import { textStyle } from '../ui/text';
import { choosePop, PLOTS } from './harvestPops';
import type { Minigame, MinigameContext } from './Minigame';

export const RIPE_NEEDED = 8;
const SPACING_X = 90;
const ROWS_Y = [262, 382];
const CRATE = { x: GAME_WIDTH / 2, y: 500 };
const SCALE = 4;
const SPAWN_MS = { min: 450, max: 800 };
const UP_MS = { min: 1200, max: 1800 };

interface Plot {
  x: number;
  y: number;
  corn?: Phaser.GameObjects.Image;
}

// Herfst: corn pops up from the moestuin for a moment. Tap the ripe corn to put
// it in the crate; unripe corn only wobbles. Missing one costs nothing.
export class Harvest implements Minigame {
  private plots: Plot[] = [];
  private harvested = 0;
  private tapped = 0;
  private unripeStreak = 0;
  private crate!: Phaser.GameObjects.Image;
  private counter!: Phaser.GameObjects.Text;
  private spawner?: Phaser.Time.TimerEvent;

  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene, season } = this.ctx;

    this.plots = Array.from({ length: PLOTS }, (_, i) => {
      const x = GAME_WIDTH / 2 + ((i % 3) - 1) * SPACING_X;
      const y = ROWS_Y[Math.floor(i / 3)];
      tile(scene, season, x, y, TILES_FRAME.soil).setScale(SCALE);
      return { x, y };
    });

    this.crate = tile(scene, 'zomer', CRATE.x, CRATE.y, TILES_FRAME.crate).setScale(4).setDepth(10);
    this.counter = scene.add
      .text(CRATE.x + 52, CRATE.y, `0/${RIPE_NEEDED}`, textStyle(20, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 5 }))
      .setOrigin(0, 0.5)
      ;

    this.scheduleSpawn(200);
  }

  private scheduleSpawn(delay = Phaser.Math.Between(SPAWN_MS.min, SPAWN_MS.max)) {
    this.spawner = this.ctx.scene.time.delayedCall(delay, () => {
      if (this.tapped >= RIPE_NEEDED) return;
      const pop = choosePop(this.plots.map((p) => p.corn !== undefined), this.unripeStreak, Math.random);
      if (pop) {
        this.unripeStreak = pop.ripe ? 0 : this.unripeStreak + 1;
        this.popUp(this.plots[pop.plot], pop.ripe);
      }
      this.scheduleSpawn();
    });
  }

  private popUp(plot: Plot, ripe: boolean) {
    const { scene } = this.ctx;
    const corn = tile(scene, 'zomer', plot.x, plot.y + 14, ripe ? TILES_FRAME.cornRipe : TILES_FRAME.cornUnripe)
      .setScale(SCALE, 0)
      .setOrigin(0.5, 1)
      .setDepth(5)
      ;
    plot.corn = corn;
    corn.setInteractive();

    const hide = () => {
      corn.disableInteractive();
      scene.tweens.add({
        targets: corn,
        scaleY: 0,
        duration: 160,
        onComplete: () => {
          corn.destroy();
          if (plot.corn === corn) plot.corn = undefined;
        },
      });
    };

    scene.tweens.add({ targets: corn, scaleY: SCALE, duration: 160, ease: 'Back.easeOut' });
    const stay = scene.time.delayedCall(Phaser.Math.Between(UP_MS.min, UP_MS.max), hide);

    corn.on('pointerdown', () => {
      if (!ripe) {
        this.notRipe(corn);
        return;
      }
      if (this.tapped >= RIPE_NEEDED) return;
      this.tapped++;
      stay.remove();
      corn.disableInteractive();
      plot.corn = undefined;
      this.harvest(corn);
    });
  }

  private harvest(corn: Phaser.GameObjects.Image) {
    const { scene } = this.ctx;
    scene.tweens.killTweensOf(corn);
    corn.setOrigin(0.5).setScale(SCALE).setDepth(20);
    corn.y -= 32;
    scene.tweens.add({
      targets: corn,
      x: CRATE.x,
      y: { value: CRATE.y - 10, ease: 'Back.easeIn' },
      scale: 1.5,
      duration: 420,
      onComplete: () => {
        corn.destroy();
        this.harvested++;
        this.counter.setText(`${this.harvested}/${RIPE_NEEDED}`);
        scene.tweens.add({ targets: this.crate, scaleY: { from: 3.4, to: 4 }, duration: 250, ease: 'Back.easeOut' });
        if (this.harvested === RIPE_NEEDED) this.finish();
      },
    });
  }

  private finish() {
    this.spawner?.remove();
    this.plots.forEach((p) => p.corn?.disableInteractive());
    this.ctx.complete();
  }

  private notRipe(corn: Phaser.GameObjects.Image) {
    const { scene } = this.ctx;
    scene.tweens.add({ targets: corn, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => corn.setAngle(0) });
    const label = scene.add
      .text(corn.x, corn.y - 80, NL.minigame.notRipe, textStyle(15, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30);
    scene.tweens.add({ targets: label, y: label.y - 18, alpha: 0, delay: 500, duration: 500, onComplete: () => label.destroy() });
  }
}
