import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { tile } from '../ui/Garden';
import { textStyle } from '../ui/text';
import {
  allPlanted,
  BULBS_PER_VISIT,
  chooseTarget,
  DEER_EAT_MS,
  DEER_HOP_MS,
  DEER_WALK_MS,
  deerDelay,
  HOLES,
} from './bulbPatch';
import type { Minigame, MinigameContext } from './Minigame';

const SPACING_X = 90;
const ROWS_Y = [262, 382];
const BASKET = { x: GAME_WIDTH / 2, y: 500 };
const SCALE = 4;
const SNAP_DISTANCE = 44;
const BULB_Y = BASKET.y - 24;
const BULB_SIZE = 8;
// The bulb can be picked up anywhere on the crate, not just on the bulb itself.
const GRAB_AREA = { left: BASKET.x - 36, top: BULB_Y - 20, width: 72, height: 80 };
// The deer's head is this far from the middle of the sprite, so it stands
// beside a hole with its head over it.
const HEAD_OFFSET = 32;
const OFF_SCREEN = 70;
const RETRY_MS = 500;

interface Hole {
  x: number;
  y: number;
  planted: boolean;
  // A bulb is on its way into this hole.
  reserved: boolean;
  mound: Phaser.GameObjects.Image;
}

interface Deer {
  sprite: Phaser.GameObjects.Image;
  walk: Phaser.Time.TimerEvent;
  eat?: Phaser.Time.TimerEvent;
  target: number;
  eaten: number;
}

// Herfst: drag bulbs from the basket into the moestuin. An edelhert keeps
// coming to eat them; tap it to chase it off. An eaten bulb leaves an empty
// hole to plant again. Done when every hole has a bulb at the same time.
export class Bulbs implements Minigame {
  private holes: Hole[] = [];
  private deer?: Deer;
  private basketBulb?: Phaser.GameObjects.Image;
  private visit?: Phaser.Time.TimerEvent;
  private startedAt = 0;
  private done = false;

  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene, season } = this.ctx;
    this.startedAt = scene.time.now;

    this.holes = Array.from({ length: HOLES }, (_, i) => {
      const x = GAME_WIDTH / 2 + ((i % 3) - 1) * SPACING_X;
      const y = ROWS_Y[Math.floor(i / 3)];
      tile(scene, season, x, y, TILES_FRAME.soil).setScale(SCALE);
      const mound = scene.add.image(x, y + 10, 'mound').setScale(SCALE).setVisible(false);
      return { x, y, planted: false, reserved: false, mound };
    });

    tile(scene, 'zomer', BASKET.x, BASKET.y, TILES_FRAME.crate).setScale(SCALE).setDepth(10);
    this.offerBulb();
    this.scheduleVisit(deerDelay(0));
  }

  private offerBulb() {
    const { scene } = this.ctx;
    const bulb = scene.add.image(BASKET.x, BULB_Y, 'bulb').setScale(SCALE).setDepth(11);
    // The hit area is in the bulb's own unscaled pixels, measured from its top-left corner.
    const left = BASKET.x - (BULB_SIZE * SCALE) / 2;
    const top = BULB_Y - (BULB_SIZE * SCALE) / 2;
    const grab = new Phaser.Geom.Rectangle(
      (GRAB_AREA.left - left) / SCALE,
      (GRAB_AREA.top - top) / SCALE,
      GRAB_AREA.width / SCALE,
      GRAB_AREA.height / SCALE,
    );
    bulb.setInteractive({ hitArea: grab, hitAreaCallback: Phaser.Geom.Rectangle.Contains, draggable: true });
    this.basketBulb = bulb;
    scene.tweens.add({ targets: bulb, scale: { from: 0, to: SCALE }, duration: 200, ease: 'Back.easeOut' });

    bulb.on('drag', (_pointer: Phaser.Input.Pointer, x: number, y: number) => bulb.setPosition(x, y).setDepth(40));
    bulb.on('dragend', () => {
      const hole = this.holes.find(
        (h) => !h.planted && !h.reserved && Phaser.Math.Distance.Between(bulb.x, bulb.y, h.x, h.y) <= SNAP_DISTANCE,
      );
      bulb.disableInteractive();
      if (!hole || this.done) {
        scene.tweens.add({ targets: bulb, scale: 0, duration: 150, onComplete: () => bulb.destroy() });
        if (!this.done) this.offerBulb();
        return;
      }
      hole.reserved = true;
      this.offerBulb();
      scene.tweens.add({
        targets: bulb,
        x: hole.x,
        y: hole.y + 6,
        scale: 2,
        duration: 150,
        onComplete: () => {
          bulb.destroy();
          hole.reserved = false;
          this.plant(hole);
        },
      });
    });
  }

  private plant(hole: Hole) {
    const { scene } = this.ctx;
    if (hole.planted || this.done) return;
    hole.planted = true;
    hole.mound.setVisible(true);
    scene.tweens.add({ targets: hole.mound, scaleY: { from: 1, to: SCALE }, duration: 200, ease: 'Back.easeOut' });
    if (allPlanted(this.planted())) this.finish();
  }

  private planted() {
    return this.holes.map((h) => h.planted);
  }

  private elapsed() {
    return this.ctx.scene.time.now - this.startedAt;
  }

  private scheduleVisit(delay: number) {
    this.visit = this.ctx.scene.time.delayedCall(delay, () => {
      const target = chooseTarget(this.planted(), Math.random);
      if (target === null) this.scheduleVisit(RETRY_MS);
      else this.deerArrives(target);
    });
  }

  private deerArrives(target: number) {
    const { scene } = this.ctx;
    const hole = this.holes[target];
    const fromLeft = hole.x < GAME_WIDTH / 2 || (hole.x === GAME_WIDTH / 2 && Math.random() < 0.5);
    const sprite = scene.add
      .image(fromLeft ? -OFF_SCREEN : GAME_WIDTH + OFF_SCREEN, hole.y + 24, 'deer-1')
      .setOrigin(0.5, 1)
      .setScale(SCALE)
      .setFlipX(!fromLeft)
      .setDepth(30);
    sprite.setInteractive();
    sprite.on('pointerdown', () => this.chase());

    let frame = 1;
    const walk = scene.time.addEvent({
      delay: 150,
      loop: true,
      callback: () => {
        frame = 3 - frame;
        sprite.setTexture(`deer-${frame}`);
      },
    });
    this.deer = { sprite, walk, target, eaten: 0 };
    this.walkTo(target, DEER_WALK_MS);
  }

  private walkTo(target: number, duration: number) {
    const { scene } = this.ctx;
    const deer = this.deer!;
    const hole = this.holes[target];
    const facingRight = deer.sprite.x < hole.x;
    deer.target = target;
    deer.walk.paused = false;
    deer.sprite.setFlipX(!facingRight);
    scene.tweens.add({
      targets: deer.sprite,
      x: hole.x + (facingRight ? -HEAD_OFFSET : HEAD_OFFSET),
      y: hole.y + 24,
      duration,
      onComplete: () => this.eat(),
    });
  }

  private eat() {
    const { scene } = this.ctx;
    const deer = this.deer!;
    deer.walk.paused = true;
    deer.sprite.setTexture('deer-1');
    scene.tweens.add({ targets: deer.sprite, angle: deer.sprite.flipX ? -6 : 6, duration: 200, yoyo: true, repeat: -1 });
    deer.eat = scene.time.delayedCall(DEER_EAT_MS, () => {
      scene.tweens.killTweensOf(deer.sprite);
      deer.sprite.setAngle(0);
      const hole = this.holes[deer.target];
      if (hole.planted) {
        hole.planted = false;
        hole.mound.setVisible(false);
        deer.eaten++;
        this.crumbs(hole);
      }
      const next = chooseTarget(this.planted(), Math.random);
      if (deer.eaten >= BULBS_PER_VISIT || next === null) this.leave(false);
      else this.walkTo(next, DEER_HOP_MS);
    });
  }

  private chase() {
    const { scene } = this.ctx;
    const deer = this.deer;
    if (!deer) return;
    const label = scene.add
      .text(deer.sprite.x, deer.sprite.y - 110, NL.minigame.chaseDeer, textStyle(16, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(50);
    scene.tweens.add({ targets: label, y: label.y - 20, alpha: 0, delay: 400, duration: 500, onComplete: () => label.destroy() });
    this.leave(true);
  }

  // The deer walks off when it has eaten enough, or leaps away when chased.
  private leave(chased: boolean) {
    const { scene } = this.ctx;
    const deer = this.deer;
    if (!deer) return;
    this.deer = undefined;
    deer.eat?.remove();
    deer.sprite.disableInteractive();
    scene.tweens.killTweensOf(deer.sprite);
    deer.sprite.setAngle(0);
    deer.walk.paused = false;

    const toLeft = deer.sprite.x < GAME_WIDTH / 2;
    deer.sprite.setFlipX(toLeft);
    scene.tweens.add({
      targets: deer.sprite,
      x: toLeft ? -OFF_SCREEN : GAME_WIDTH + OFF_SCREEN,
      duration: chased ? 450 : DEER_WALK_MS,
      onComplete: () => {
        deer.walk.remove();
        deer.sprite.destroy();
      },
    });
    if (chased) scene.tweens.add({ targets: deer.sprite, y: deer.sprite.y - 30, duration: 120, yoyo: true, repeat: 1 });
    if (!this.done) this.scheduleVisit(deerDelay(this.elapsed()));
  }

  private crumbs(hole: Hole) {
    const { scene } = this.ctx;
    const bulb = scene.add.image(hole.x, hole.y, 'bulb').setScale(2).setDepth(35);
    scene.tweens.add({ targets: bulb, y: hole.y - 40, alpha: 0, duration: 400, onComplete: () => bulb.destroy() });
  }

  private finish() {
    this.done = true;
    this.visit?.remove();
    this.basketBulb?.disableInteractive().setVisible(false);
    this.leave(true);
    this.ctx.complete();
  }
}
