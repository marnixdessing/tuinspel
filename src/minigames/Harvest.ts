import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { tile } from '../ui/Garden';
import { textStyle } from '../ui/text';
import { harvestField, RIPE } from './harvestField';
import type { Minigame, MinigameContext } from './Minigame';

const COLUMNS = 4;
const SPACING_X = 64;
const SPACING_Y = 78;
const TOP = 218;
const CRATE = { x: GAME_WIDTH / 2, y: 500 };

// Herfst: tap the ripe corn to put it in the crate. Unripe plants only wobble.
export class Harvest implements Minigame {
  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene, season } = this.ctx;
    const left = GAME_WIDTH / 2 - ((COLUMNS - 1) * SPACING_X) / 2;

    const crate = tile(scene, 'zomer', CRATE.x, CRATE.y, TILES_FRAME.crate).setScale(4).setDepth(10);
    const counter = scene.add
      .text(CRATE.x + 52, CRATE.y, `0/${RIPE}`, textStyle(20, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 5 }))
      .setOrigin(0, 0.5);
    let harvested = 0;
    const plants: Phaser.GameObjects.Image[] = [];

    harvestField(Math.random).forEach((ripe, i) => {
      const x = left + (i % COLUMNS) * SPACING_X;
      const y = TOP + Math.floor(i / COLUMNS) * SPACING_Y;
      tile(scene, season, x, y + 8, TILES_FRAME.soil).setScale(3);
      const plant = tile(scene, 'zomer', x, y, ripe ? TILES_FRAME.cornRipe : TILES_FRAME.cornUnripe).setScale(3);
      plant.setInteractive();
      plants.push(plant);

      if (ripe) {
        scene.tweens.add({ targets: plant, angle: { from: -3, to: 3 }, duration: 900 + i * 37, yoyo: true, repeat: -1 });
      }

      plant.on('pointerdown', () => {
        if (!ripe) {
          this.notRipe(plant);
          return;
        }
        plant.disableInteractive();
        scene.tweens.killTweensOf(plant);
        plant.setDepth(20);
        scene.tweens.add({
          targets: plant,
          x: CRATE.x,
          y: { value: CRATE.y - 10, ease: 'Back.easeIn' },
          scale: 1.5,
          angle: 0,
          duration: 450,
          onComplete: () => {
            plant.destroy();
            harvested++;
            counter.setText(`${harvested}/${RIPE}`);
            scene.tweens.add({ targets: crate, scaleY: { from: 3.4, to: 4 }, duration: 250, ease: 'Back.easeOut' });
            if (harvested === RIPE) {
              plants.forEach((p) => p.active && p.disableInteractive());
              this.ctx.complete();
            }
          },
        });
      });
    });
  }

  private notRipe(plant: Phaser.GameObjects.Image) {
    const { scene } = this.ctx;
    if (scene.tweens.isTweening(plant)) return;
    scene.tweens.add({ targets: plant, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => plant.setAngle(0) });
    const label = scene.add
      .text(plant.x, plant.y - 34, NL.minigame.notRipe, textStyle(15, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30);
    scene.tweens.add({ targets: label, y: label.y - 18, alpha: 0, delay: 500, duration: 500, onComplete: () => label.destroy() });
  }
}
