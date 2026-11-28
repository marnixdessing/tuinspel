import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { tile } from '../ui/Garden';
import type { Minigame, MinigameContext } from './Minigame';
import { allGreen, step, type PlantState } from './waterLevel';

const PLOTS = [
  [GAME_WIDTH / 2 - 90, 250],
  [GAME_WIDTH / 2, 250],
  [GAME_WIDTH / 2 + 90, 250],
  [GAME_WIDTH / 2 - 90, 370],
  [GAME_WIDTH / 2, 370],
  [GAME_WIDTH / 2 + 90, 370],
];
const CAN_HOME = { x: GAME_WIDTH / 2, y: 500 };
// The can is held above the finger so it stays visible; water lands where the finger is.
const CAN_LIFT = 46;
const REACH = 46;
const GRAB_RADIUS = 56;
const BAR_WIDTH = 50;

interface Plot extends PlantState {
  x: number;
  y: number;
  plant: Phaser.GameObjects.Image;
  bar: Phaser.GameObjects.Rectangle;
}

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

// Zomer: drag the watering can to each dry plant and hold it there until the
// plant perks up. Plants dry out again, quickly at first and slower as time
// goes on, so the player keeps switching until all six are green at once.
export class Water implements Minigame {
  private plots: Plot[] = [];

  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene, season } = this.ctx;

    this.plots = PLOTS.map(([x, y]) => {
      tile(scene, season, x, y + 6, TILES_FRAME.soil).setScale(4);
      const plant = tile(scene, 'zomer', x, y, TILES_FRAME.dryPlant).setScale(3);
      scene.add.rectangle(x, y - 38, BAR_WIDTH + 4, 10, color(PALETTE.outline));
      const bar = scene.add.rectangle(x - BAR_WIDTH / 2, y - 38, 0, 6, color(PALETTE.water)).setOrigin(0, 0.5);
      return { x, y, plant, bar, level: 0, green: false };
    });

    const can = tile(scene, 'zomer', CAN_HOME.x, CAN_HOME.y, TILES_FRAME.wateringCan).setScale(4).setDepth(20);
    scene.tweens.add({ targets: can, y: CAN_HOME.y - 6, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    let target: { x: number; y: number } | undefined;
    let lastDrop = 0;
    let done = false;
    let elapsed = 0;

    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const nearCan = Phaser.Math.Distance.Between(pointer.x, pointer.y, can.x, can.y) < GRAB_RADIUS;
      const nearHome = Phaser.Math.Distance.Between(pointer.x, pointer.y, CAN_HOME.x, CAN_HOME.y) < GRAB_RADIUS;
      if (done || !(nearCan || nearHome)) return;
      scene.tweens.killTweensOf(can);
      target = { x: pointer.x, y: pointer.y };
      can.setPosition(pointer.x, pointer.y - CAN_LIFT).setAngle(-25);
    });
    scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!target || !pointer.isDown) return;
      target = { x: pointer.x, y: pointer.y };
      can.setPosition(pointer.x, pointer.y - CAN_LIFT);
    });
    const release = () => {
      if (!target) return;
      target = undefined;
      scene.tweens.add({ targets: can, x: CAN_HOME.x, y: CAN_HOME.y, angle: 0, duration: 250, ease: 'Sine.easeOut' });
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);

    const onUpdate = (time: number, delta: number) => {
      elapsed += delta;
      if (target && time - lastDrop > 70) {
        lastDrop = time;
        this.drop(can.x - 30, can.y + 6, target.y);
      }
      const watered = target && this.plots.find((p) => Phaser.Math.Distance.Between(p.x, p.y, target!.x, target!.y) < REACH);
      for (const plot of this.plots) {
        const wasGreen = plot.green;
        Object.assign(plot, step(plot, delta, plot === watered, elapsed));
        plot.bar.width = BAR_WIDTH * plot.level;
        if (plot.green && !wasGreen) this.perkUp(plot);
        if (!plot.green && wasGreen) this.wilt(plot);
      }
      if (allGreen(this.plots)) this.finish();
    };
    scene.events.on('update', onUpdate);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off('update', onUpdate));

    this.finish = () => {
      scene.events.off('update', onUpdate);
      target = undefined;
      done = true;
      scene.tweens.add({ targets: can, x: CAN_HOME.x, y: CAN_HOME.y, angle: 0, duration: 250 });
      this.ctx.complete();
    };
  }

  private finish = () => {};

  private drop(x: number, y: number, groundY: number) {
    const { scene } = this.ctx;
    const drop = scene.add.image(x + Phaser.Math.Between(-4, 4), y, 'drop').setScale(2).setDepth(19);
    scene.tweens.add({
      targets: drop,
      y: Math.max(groundY, y + 20),
      alpha: 0.2,
      duration: 260,
      onComplete: () => drop.destroy(),
    });
  }

  private perkUp(plot: Plot) {
    const { scene } = this.ctx;
    plot.plant.setFrame(TILES_FRAME.wetPlant);
    plot.bar.setFillStyle(color(PALETTE.leaf));
    scene.tweens.add({ targets: plot.plant, scale: { from: 3.6, to: 3 }, duration: 350, ease: 'Back.easeOut' });
  }

  private wilt(plot: Plot) {
    const { scene } = this.ctx;
    plot.plant.setFrame(TILES_FRAME.dryPlant);
    plot.bar.setFillStyle(color(PALETTE.water));
    scene.tweens.add({ targets: plot.plant, scaleY: { from: 2.6, to: 3 }, duration: 300, ease: 'Sine.easeOut' });
  }
}
