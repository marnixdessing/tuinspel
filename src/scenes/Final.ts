import Phaser from 'phaser';
import { AVATAR } from '../config/assets';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { NL } from '../i18n/nl';
import { reset } from '../state/store';
import { Button } from '../ui/Button';
import { DialogueBox } from '../ui/DialogueBox';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { textStyle } from '../ui/text';

export class Final extends Phaser.Scene {
  constructor() {
    super('Final');
  }

  create() {
    fadeIn(this);
    drawGarden(this, 'lente');
    const cx = GAME_WIDTH / 2;

    new DialogueBox(this).show(NL.final.lines, () => {
      this.add.rectangle(cx, 250, 136, 136, Phaser.Display.Color.HexStringToColor(PALETTE.outline).color);
      this.add.image(cx, 250, AVATAR).setDisplaySize(128, 128);
      const title = this.add
        .text(cx, 380, NL.final.title, textStyle(30, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 6 }))
        .setOrigin(0.5)
        .setScale(0);
      this.tweens.add({ targets: title, scale: 1, duration: 500, ease: 'Back.easeOut' });
      new Button(this, cx, 478, NL.final.again, () => {
        reset();
        fadeTo(this, 'Title');
      });
    });
  }
}
