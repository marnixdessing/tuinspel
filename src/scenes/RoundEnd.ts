import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { ROUNDS } from '../config/rounds';
import { NL } from '../i18n/nl';
import { drawGardenMap } from '../garden/GardenMap';
import { gardenLook } from '../garden/gardenState';
import { sceneFor } from '../state/flow';
import { isPassword } from '../state/password';
import { dispatch, progress } from '../state/store';
import { Button } from '../ui/Button';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { PasswordField } from '../ui/PasswordField';
import { textStyle } from '../ui/text';

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

export class RoundEnd extends Phaser.Scene {
  constructor() {
    super('RoundEnd');
  }

  create() {
    fadeIn(this);
    const { round } = progress();
    const { season } = ROUNDS[round];
    const last = round === ROUNDS.length - 1;
    const cx = GAME_WIDTH / 2;

    drawGarden(this, season);
    drawGardenMap(this, gardenLook(round, true));

    const panel = this.add.graphics();
    panel.fillStyle(color(PALETTE.outline));
    panel.fillRoundedRect(16, 92, GAME_WIDTH - 32, 440, 12);
    panel.fillStyle(color(PALETTE.soilLight));
    panel.fillRoundedRect(20, 96, GAME_WIDTH - 40, 432, 9);

    this.add.text(cx, 132, NL.roundEnd.done, textStyle(22)).setOrigin(0.5);

    if (last) {
      this.showPresent(cx, 236, 334);
      this.add
        .text(cx, 390, NL.roundEnd.waitLast, textStyle(15, undefined, { align: 'center', wordWrap: { width: 250 } }))
        .setOrigin(0.5);
      new Button(this, cx, 478, NL.roundEnd.last, () => fadeTo(this, sceneFor(dispatch('next'))));
      return;
    }

    // Kept in the upper half where possible: the phone's keyboard covers the rest.
    this.showPresent(cx, 222, 298);
    this.add
      .text(cx, 344, NL.roundEnd.passwordHint, textStyle(15, undefined, { align: 'center', wordWrap: { width: 250 } }))
      .setOrigin(0.5);
    const wrong = this.add.text(cx, 442, '', textStyle(14, PALETTE.redDark)).setOrigin(0.5);

    let unlocked = false;
    const tryPassword = () => {
      if (unlocked) return;
      if (!isPassword(field.value)) {
        wrong.setText(NL.roundEnd.wrong);
        field.shake();
        return;
      }
      unlocked = true;
      field.blur();
      // The camera fade doesn't cover HTML on top of the canvas.
      field.setVisible(false);
      fadeTo(this, sceneFor(dispatch('next')));
    };
    const field = new PasswordField(this, cx, 406, tryPassword, () => wrong.setText(''));
    new Button(this, cx, 490, NL.roundEnd.next, tryPassword);
  }

  private showPresent(x: number, y: number, textY: number) {
    const gift = this.drawPresent(x, y);
    this.tweens.add({ targets: gift, angle: { from: -4, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.text(x, textY, NL.roundEnd.present, textStyle(20)).setOrigin(0.5);
  }

  private drawPresent(x: number, y: number) {
    const box = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(color(PALETTE.outline));
    g.fillRect(-52, -36, 104, 88);
    g.fillRect(-58, -52, 116, 24);
    g.fillStyle(color(PALETTE.red));
    g.fillRect(-48, -32, 96, 80);
    g.fillStyle(color(PALETTE.redDark));
    g.fillRect(-54, -48, 108, 16);
    g.fillStyle(color(PALETTE.yellow));
    g.fillRect(-8, -48, 16, 96);
    g.fillTriangle(0, -50, -28, -70, -20, -46);
    g.fillTriangle(0, -50, 28, -70, 20, -46);
    box.add(g);
    return box;
  }
}
