import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { tile } from '../ui/Garden';
import { textStyle } from '../ui/text';
import type { Minigame, MinigameContext } from './Minigame';
import { HITS_NEEDED, isHit, leanFor, markerAt, zoneWidth } from './treeTiming';

const TREE = { x: GAME_WIDTH / 2 - 20, y: 380 };
const AXE = { x: GAME_WIDTH / 2 + 84, y: 340 };
const BAR = { x: 40, y: 470, width: GAME_WIDTH - 80, height: 26 };
const PERIOD_MS = 1500;

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

// Lente: tap when the marker is in the green zone. Eight hits fell the tree;
// misses make the zone wider.
export class Tree implements Minigame {
  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene, season } = this.ctx;

    const stump = tile(scene, season, TREE.x, TREE.y - 20, TILES_FRAME.stump).setScale(4).setVisible(false);
    const tree = tile(scene, season, TREE.x, TREE.y, TILES_FRAME.pine).setScale(10).setOrigin(0.5, 0.95);
    const axe = tile(scene, 'zomer', AXE.x, AXE.y, TILES_FRAME.axe).setScale(4).setOrigin(0.7, 0.85).setDepth(10);

    scene.add.rectangle(BAR.x - 3, BAR.y - 3, BAR.width + 6, BAR.height + 6, color(PALETTE.outline)).setOrigin(0);
    scene.add.rectangle(BAR.x, BAR.y, BAR.width, BAR.height, color(PALETTE.soilLight)).setOrigin(0);
    const zone = scene.add.rectangle(0, BAR.y, 0, BAR.height, color(PALETTE.leaf)).setOrigin(0);
    const marker = scene.add.rectangle(BAR.x, BAR.y - 8, 6, BAR.height + 16, color(PALETTE.outline)).setOrigin(0.5, 0);
    const pips = Array.from({ length: HITS_NEEDED }, (_, i) =>
      scene.add.circle(GAME_WIDTH / 2 + (i - (HITS_NEEDED - 1) / 2) * 24, BAR.y + 50, 6).setStrokeStyle(2, color(PALETTE.outline)),
    );

    let hits = 0;
    let misses = 0;
    let center = 0.5;
    let elapsed = 0;
    let busy = false;

    const placeZone = () => {
      const width = zoneWidth(misses);
      center = Phaser.Math.FloatBetween(width / 2, 1 - width / 2);
      zone.setPosition(BAR.x + (center - width / 2) * BAR.width, BAR.y);
      zone.width = width * BAR.width;
    };
    const showChops = () =>
      pips.forEach((pip, i) => pip.setFillStyle(color(i < hits ? PALETTE.outline : PALETTE.soilLight)));
    placeZone();
    showChops();

    const onUpdate = (_time: number, delta: number) => {
      if (busy) return;
      elapsed += delta;
      marker.x = BAR.x + markerAt(elapsed, PERIOD_MS) * BAR.width;
    };
    scene.events.on('update', onUpdate);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off('update', onUpdate));

    const onTap = () => {
      if (busy) return;
      busy = true;
      const position = (marker.x - BAR.x) / BAR.width;

      if (!isHit(position, center, zoneWidth(misses))) {
        misses++;
        this.missed(axe);
        placeZone();
        busy = false;
        return;
      }

      hits++;
      showChops();
      scene.tweens.killTweensOf(axe);
      axe.setAngle(0);
      this.chop(axe, tree, leanFor(hits), () => {
        if (hits < HITS_NEEDED) {
          placeZone();
          busy = false;
          return;
        }
        scene.events.off('update', onUpdate);
        scene.input.off('pointerdown', onTap);
        this.fell(tree, stump);
      });
    };
    scene.input.on('pointerdown', onTap);
  }

  private chop(axe: Phaser.GameObjects.Image, tree: Phaser.GameObjects.Image, lean: number, done: () => void) {
    const { scene } = this.ctx;
    scene.tweens.chain({
      targets: axe,
      tweens: [
        { angle: 30, duration: 120, ease: 'Sine.easeOut' },
        {
          angle: -60,
          duration: 90,
          ease: 'Sine.easeIn',
          onComplete: () => {
            scene.cameras.main.shake(120, 0.008);
            this.chips(TREE.x + 10, TREE.y - 20);
            scene.tweens.add({ targets: tree, angle: { from: lean - 3, to: lean + 3 }, duration: 60, yoyo: true, repeat: 1, onComplete: () => tree.setAngle(lean) });
          },
        },
        { angle: 0, duration: 200, delay: 120, onComplete: done },
      ],
    });
  }

  private chips(x: number, y: number) {
    const { scene } = this.ctx;
    for (let i = 0; i < 6; i++) {
      const chip = scene.add.rectangle(x, y, 4, 4, color(i % 2 ? PALETTE.soil : PALETTE.soilLight)).setDepth(15);
      scene.tweens.add({
        targets: chip,
        x: x + Phaser.Math.Between(-10, 40),
        y: y + Phaser.Math.Between(-30, 10),
        alpha: 0,
        duration: 400,
        onComplete: () => chip.destroy(),
      });
    }
  }

  private missed(axe: Phaser.GameObjects.Image) {
    const { scene } = this.ctx;
    scene.tweens.add({ targets: axe, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => axe.setAngle(0) });
    const label = scene.add
      .text(AXE.x, AXE.y - 60, NL.minigame.miss, textStyle(16, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30);
    scene.tweens.add({ targets: label, y: label.y - 16, alpha: 0, delay: 300, duration: 400, onComplete: () => label.destroy() });
  }

  private fell(tree: Phaser.GameObjects.Image, stump: Phaser.GameObjects.Image) {
    const { scene } = this.ctx;
    stump.setVisible(true);
    scene.tweens.add({
      targets: tree,
      angle: -90,
      duration: 900,
      ease: 'Quad.easeIn',
      onComplete: () => {
        scene.cameras.main.shake(250, 0.015);
        scene.tweens.add({ targets: tree, alpha: 0, delay: 400, duration: 500, onComplete: () => this.ctx.complete() });
      },
    });
  }
}
