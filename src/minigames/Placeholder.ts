import { GAME_WIDTH } from '../config/layout';
import { textStyle } from '../ui/text';
import type { Minigame, MinigameContext } from './Minigame';

export class Placeholder implements Minigame {
  constructor(private readonly ctx: MinigameContext) {}

  start() {
    const { scene } = this.ctx;
    scene.add.text(GAME_WIDTH / 2, 300, 'tik', textStyle(24)).setOrigin(0.5);
    scene.input.once('pointerdown', () => this.ctx.complete());
  }
}
