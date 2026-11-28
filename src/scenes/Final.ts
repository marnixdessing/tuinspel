import Phaser from 'phaser';
import { AVATAR } from '../config/assets';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { NL } from '../i18n/nl';
import { drawGardenMap } from '../garden/GardenMap';
import { finalLook } from '../garden/gardenState';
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
    drawGardenMap(this, finalLook());
    const cx = GAME_WIDTH / 2;

    new DialogueBox(this).show(NL.final.lines, () => {
      this.add.rectangle(cx, 414, 52, 52, Phaser.Display.Color.HexStringToColor(PALETTE.outline).color);
      this.add.image(cx, 414, AVATAR).setDisplaySize(48, 48);
      const title = this.add
        .text(cx, 116, NL.final.title, textStyle(30, PALETTE.white, { stroke: PALETTE.outline, strokeThickness: 6 }))
        .setOrigin(0.5)
        .setScale(0);
      this.tweens.add({ targets: title, scale: 1, duration: 500, ease: 'Back.easeOut' });
      new Button(this, cx, 470, NL.final.minigames, () => fadeTo(this, 'Minigames'));
      new Button(this, cx, 528, NL.final.again, () => {
        reset();
        fadeTo(this, 'Title');
      });
    });
  }
}
