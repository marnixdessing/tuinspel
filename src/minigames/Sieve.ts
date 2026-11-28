import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import type { Minigame, MinigameContext } from './Minigame';
import { listenForShake, requestMotion } from './motion';
import { sieveProgress } from './sieveWork';

const SIEVE = { x: GAME_WIDTH / 2, y: 300, minX: 80, maxX: GAME_WIDTH - 80 };
const BOWL = { x: GAME_WIDTH / 2, y: 440 };
const BAR = { x: GAME_WIDTH / 2 - 100, y: 200, width: 200 };
const PARTICLE_EVERY_MS = 45;

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

// Move the sieve side to side (or shake the phone) until the chaff is out and
// the seeds are in the bowl.
export class Sieve implements Minigame {
  private progress = 0;
  private lastParticle = 0;
  private done = false;

  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene } = this.ctx;
    // iOS only grants motion access from a finger lifting, not from the touch
    // that closed the dialogue or started the minigame.
    scene.input.once('pointerup', () => void requestMotion());

    const bowl = scene.add.image(BOWL.x, BOWL.y, 'bowl').setScale(5);
    const pile = scene.add.rectangle(BOWL.x, BOWL.y - 10, 70, 0, color(PALETTE.yellow)).setOrigin(0.5, 1);
    const sieve = scene.add.container(SIEVE.x, SIEVE.y).setDepth(10);
    sieve.add(scene.add.image(0, 0, 'sieve').setScale(6));
    for (let i = 0; i < 18; i++) {
      const bit = i % 3 === 0 ? PALETTE.woodDark : PALETTE.yellow;
      sieve.add(scene.add.rectangle(Phaser.Math.Between(-48, 48), Phaser.Math.Between(-16, -4), 6, 6, color(bit)));
    }

    scene.add.rectangle(BAR.x - 2, BAR.y - 2, BAR.width + 4, 12, color(PALETTE.outline)).setOrigin(0);
    const bar = scene.add.rectangle(BAR.x, BAR.y, 0, 8, color(PALETTE.yellow)).setOrigin(0);

    const add = (amount: number) => {
      if (this.done) return;
      this.progress = sieveProgress(this.progress, amount);
      bar.width = BAR.width * this.progress;
      pile.height = 18 * this.progress;
      this.particles(sieve.x);
      if (this.progress < 1) return;
      this.done = true;
      stopShake();
      scene.tweens.add({ targets: sieve, x: SIEVE.x, angle: 0, duration: 250 });
      scene.tweens.add({ targets: [bowl, pile], scaleY: { from: 1.2, to: 1 }, duration: 300, ease: 'Back.easeOut' });
      scene.time.delayedCall(500, () => this.ctx.complete());
    };

    let lastX: number | undefined;
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      lastX = pointer.x;
    });
    scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (lastX === undefined || !pointer.isDown || this.done) return;
      const x = Phaser.Math.Clamp(sieve.x + pointer.x - lastX, SIEVE.minX, SIEVE.maxX);
      const moved = x - sieve.x;
      lastX = pointer.x;
      sieve.x = x;
      sieve.angle = Phaser.Math.Clamp(moved * 0.8, -8, 8);
      add(Math.abs(moved));
    });
    scene.input.on('pointerup', () => {
      lastX = undefined;
      if (this.done) return;
      scene.tweens.add({ targets: sieve, angle: 0, duration: 150 });
    });

    const stopShake = listenForShake((amount) => {
      add(amount);
      if (!scene.tweens.isTweening(sieve)) {
        scene.tweens.add({ targets: sieve, angle: { from: -6, to: 6 }, duration: 60, yoyo: true, onComplete: () => sieve.setAngle(0) });
      }
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stopShake);
  }

  // Chaff flies off the sides, seeds drop through into the bowl.
  private particles(x: number) {
    const { scene } = this.ctx;
    if (scene.time.now - this.lastParticle < PARTICLE_EVERY_MS) return;
    this.lastParticle = scene.time.now;

    const chaff = scene.add.rectangle(x + Phaser.Math.Between(-40, 40), SIEVE.y - 14, 5, 3, color(PALETTE.soilLight)).setDepth(12);
    scene.tweens.add({
      targets: chaff,
      x: chaff.x + Phaser.Math.Between(-90, 90),
      y: chaff.y - Phaser.Math.Between(30, 90),
      angle: 180,
      alpha: 0,
      duration: 600,
      onComplete: () => chaff.destroy(),
    });

    const seed = scene.add.rectangle(x + Phaser.Math.Between(-30, 30), SIEVE.y + 14, 4, 4, color(PALETTE.yellow)).setDepth(9);
    scene.tweens.add({
      targets: seed,
      x: BOWL.x + Phaser.Math.Between(-30, 30),
      y: BOWL.y - 12,
      duration: 380,
      ease: 'Quad.easeIn',
      onComplete: () => seed.destroy(),
    });
  }
}
