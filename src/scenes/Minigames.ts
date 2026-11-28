import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { MINIGAME_KEYS } from '../config/rounds';
import { NL } from '../i18n/nl';
import { Button } from '../ui/Button';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { textStyle } from '../ui/text';

const FIRST_Y = 150;
const STEP_Y = 58;

// After the story: every minigame on its own, to play again as often as you
// like. Playing them doesn't change the saved progress.
export class Minigames extends Phaser.Scene {
  constructor() {
    super('Minigames');
  }

  create() {
    fadeIn(this);
    drawGarden(this, 'lente');
    const cx = GAME_WIDTH / 2;

    this.add.text(cx, 100, NL.menu.title, textStyle(26, PALETTE.outline)).setOrigin(0.5);
    MINIGAME_KEYS.forEach((key, i) => {
      new Button(this, cx, FIRST_Y + i * STEP_Y, NL.menu.games[key], () => fadeTo(this, 'Round', { free: key }));
    });
    new Button(this, cx, FIRST_Y + MINIGAME_KEYS.length * STEP_Y + 12, NL.menu.back, () => fadeTo(this, 'Final'));
  }
}
