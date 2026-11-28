import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { tile } from '../ui/Garden';
import type { Minigame, MinigameContext } from './Minigame';
import {
  BRUSH_RADIUS as BRUSH,
  cellCenter,
  CLEAR_ENOUGH,
  clearedFraction,
  cover,
  createSnowGrid,
  GRID_COLS,
  GRID_ROWS,
  SNOW_AREA as AREA,
  snowfall,
  wipeLine,
} from './snowGrid';

const SNOW_TOP = 160;
const BRUSH_KEY = `snow-brush-${BRUSH}`;
// Big enough to cover a whole grid cell, so what the player sees matches the grid.
const PATCH_RADIUS = 14;
const FLAKE_FALL_MS = 260;
const POST = { x: 130, y: 330 };
// The hook hangs from the end of the arm, column 20 of the 24 x 32 post sprite drawn at 4x.
const HOOK = { x: POST.x + (20.5 - 12) * 4, y: POST.y - 64 + 20 };
const FEEDER_HANG = { x: HOOK.x, y: HOOK.y + 34 };
const FEEDER_START = { x: GAME_WIDTH - 46, y: 520 };
const SNAP_DISTANCE = 56;

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

// Winter: wipe the snow off the marked patch while more snow keeps falling on
// it (hard at first, lighter over time), then hang the bird feeder on the post.
export class Feeder implements Minigame {
  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene } = this.ctx;
    const height = GAME_HEIGHT - SNOW_TOP;

    scene.add.rectangle(0, SNOW_TOP, GAME_WIDTH, height, color(PALETTE.grass)).setOrigin(0);
    scene.add.rectangle(AREA.x, AREA.y, AREA.width, AREA.height, color(PALETTE.soil)).setOrigin(0);
    [[AREA.x + 30, AREA.y + 120], [AREA.x + 190, AREA.y + 40], [AREA.x + 170, AREA.y + 140]].forEach(([x, y]) =>
      tile(scene, 'zomer', x, y, TILES_FRAME.stones).setScale(2),
    );

    const snow = scene.add.renderTexture(0, SNOW_TOP, GAME_WIDTH, height).setOrigin(0).setDepth(5);
    snow.fill(color(PALETTE.snow));
    const speck = scene.make.graphics({}, false);
    for (let i = 0; i < 160; i++) {
      speck.fillStyle(color(i % 3 ? PALETTE.white : PALETTE.stone));
      speck.fillRect(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(0, height), 2, 2);
    }
    snow.draw(speck);
    speck.destroy();

    if (!scene.textures.exists(BRUSH_KEY)) {
      const brush = scene.make.graphics({}, false);
      brush.fillStyle(0xffffff);
      brush.fillCircle(BRUSH, BRUSH, BRUSH);
      brush.generateTexture(BRUSH_KEY, BRUSH * 2, BRUSH * 2);
      brush.destroy();
    }

    const outline = scene.add.graphics().setDepth(6);
    outline.lineStyle(3, color(PALETTE.outline), 0.5);
    outline.strokeRect(AREA.x, AREA.y, AREA.width, AREA.height);

    scene.add.image(POST.x, POST.y, 'post').setScale(4).setDepth(7);

    const grid = createSnowGrid(AREA, GRID_COLS, GRID_ROWS);
    const barBack = scene.add.rectangle(AREA.x - 2, AREA.y - 16, AREA.width + 4, 10, color(PALETTE.outline)).setOrigin(0).setDepth(6);
    const bar = scene.add.rectangle(AREA.x, AREA.y - 14, 0, 6, color(PALETTE.water)).setOrigin(0).setDepth(6);
    const showProgress = () => (bar.width = AREA.width * Math.min(1, clearedFraction(grid) / CLEAR_ENOUGH));
    let last: { x: number; y: number } | undefined;
    let cleared = false;

    const erase = (x1: number, y1: number, x2: number, y2: number) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (BRUSH / 2)));
      for (let i = 0; i <= steps; i++) {
        const x = x1 + ((x2 - x1) * i) / steps;
        const y = y1 + ((y2 - y1) * i) / steps;
        snow.erase(BRUSH_KEY, x - BRUSH, y - SNOW_TOP - BRUSH);
      }
      wipeLine(grid, x1, y1, x2, y2, BRUSH);
    };

    const patch = scene.make.graphics({}, false);
    const landFlake = (cell: number) => {
      const { x, y } = cellCenter(grid, cell);
      const flake = scene.add.rectangle(x, y - 50, 3, 3, color(PALETTE.white)).setDepth(8);
      scene.tweens.add({
        targets: flake,
        y,
        duration: FLAKE_FALL_MS,
        onComplete: () => {
          flake.destroy();
          if (cleared || !grid.cleared[cell]) return;
          cover(grid, cell);
          patch.clear().fillStyle(color(PALETTE.snow)).fillCircle(x, y - SNOW_TOP, PATCH_RADIUS);
          patch.fillStyle(color(PALETTE.white)).fillRect(x - 4, y - SNOW_TOP - 3, 2, 2);
          snow.draw(patch);
          showProgress();
        },
      });
    };

    let elapsed = 0;
    const onUpdate = (_time: number, delta: number) => {
      if (cleared) return;
      elapsed += delta;
      snowfall(grid, delta, elapsed, Math.random).forEach(landFlake);
    };
    scene.events.on('update', onUpdate);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off('update', onUpdate);
      patch.destroy();
    });

    const checkCleared = () => {
      showProgress();
      if (clearedFraction(grid) < CLEAR_ENOUGH) return;
      cleared = true;
      scene.events.off('update', onUpdate);
      scene.tweens.add({ targets: [bar, barBack], alpha: 0, duration: 300 });
      scene.input.off('pointerdown', onDown);
      scene.input.off('pointermove', onMove);
      scene.tweens.add({ targets: outline, alpha: 0, duration: 300 });
      this.clearArea(snow);
      this.offerFeeder();
    };
    const onDown = (pointer: Phaser.Input.Pointer) => {
      if (cleared) return;
      last = { x: pointer.x, y: pointer.y };
      erase(pointer.x, pointer.y, pointer.x, pointer.y);
      checkCleared();
    };
    const onMove = (pointer: Phaser.Input.Pointer) => {
      if (cleared || !last || !pointer.isDown) return;
      erase(last.x, last.y, pointer.x, pointer.y);
      last = { x: pointer.x, y: pointer.y };
      checkCleared();
    };
    const onUp = () => {
      last = undefined;
    };
    scene.input.on('pointerdown', onDown);
    scene.input.on('pointermove', onMove);
    scene.input.on('pointerup', onUp);
  }

  private clearArea(snow: Phaser.GameObjects.RenderTexture) {
    const { scene } = this.ctx;
    const g = scene.make.graphics({}, false);
    g.fillStyle(0xffffff);
    g.fillRect(AREA.x, AREA.y - SNOW_TOP, AREA.width, AREA.height);
    snow.erase(g);
    g.destroy();
  }

  private offerFeeder() {
    const { scene } = this.ctx;
    this.ctx.setHint(NL.minigame.dragFeeder);

    const feeder = scene.add.image(FEEDER_START.x, FEEDER_START.y, 'feeder').setScale(4).setDepth(20);
    feeder.setInteractive({ draggable: true });
    scene.tweens.add({ targets: feeder, scale: { from: 0, to: 4 }, duration: 400, ease: 'Back.easeOut' });
    const bob = scene.tweens.add({ targets: feeder, y: FEEDER_START.y - 8, duration: 500, yoyo: true, repeat: -1, delay: 400 });

    feeder.on('dragstart', () => bob.stop());
    feeder.on('drag', (_pointer: Phaser.Input.Pointer, x: number, y: number) => feeder.setPosition(x, y));
    feeder.on('dragend', () => {
      if (Phaser.Math.Distance.Between(feeder.x, feeder.y, FEEDER_HANG.x, FEEDER_HANG.y) > SNAP_DISTANCE) {
        scene.tweens.add({ targets: feeder, x: FEEDER_START.x, y: FEEDER_START.y, duration: 250 });
        return;
      }
      feeder.disableInteractive();
      scene.tweens.add({
        targets: feeder,
        x: FEEDER_HANG.x,
        y: FEEDER_HANG.y,
        duration: 150,
        onComplete: () => {
          scene.tweens.add({ targets: feeder, angle: { from: 8, to: -8 }, duration: 300, yoyo: true, repeat: 1, onComplete: () => feeder.setAngle(0) });
          this.birdsArrive();
        },
      });
    });
  }

  private birdsArrive() {
    const { scene } = this.ctx;
    const spots = [
      { x: FEEDER_HANG.x - 26, y: FEEDER_HANG.y + 14, from: -40 },
      { x: AREA.x + 60, y: AREA.y + 110, from: -40 },
      { x: AREA.x + 160, y: AREA.y + 90, from: GAME_WIDTH + 40 },
    ];
    spots.forEach((spot, i) => {
      const bird = scene.add.image(spot.from, 150, 'bird-1').setScale(3).setDepth(25).setFlipX(spot.from > GAME_WIDTH);
      const flap = scene.time.addEvent({
        delay: 110,
        loop: true,
        callback: () => bird.setTexture(bird.texture.key === 'bird-1' ? 'bird-2' : 'bird-1'),
      });
      scene.tweens.add({
        targets: bird,
        x: spot.x,
        y: spot.y,
        delay: 300 + i * 350,
        duration: 1100,
        ease: 'Sine.easeOut',
        onComplete: () => {
          flap.remove();
          bird.setTexture('bird-2');
          scene.tweens.add({ targets: bird, y: spot.y - 4, duration: 180, yoyo: true, repeat: -1, repeatDelay: 600 + i * 200 });
        },
      });
    });
    scene.time.delayedCall(300 + spots.length * 350 + 1500, () => this.ctx.complete());
  }
}
