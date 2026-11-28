import Phaser from 'phaser';
import { AVATAR } from '../config/assets';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { TILES_FRAME } from '../config/tiles';
import { NL } from '../i18n/nl';
import { sceneFor } from '../state/flow';
import { dispatch, progress, reset } from '../state/store';
import { DialogueBox } from '../ui/DialogueBox';
import { drawGarden, fadeIn, fadeTo, tile } from '../ui/Garden';
import { textStyle } from '../ui/text';

const RESET_HOLD_MS = 3000;

export class Title extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    fadeIn(this);
    drawGarden(this, 'zomer');
    const cx = GAME_WIDTH / 2;

    this.add
      .text(cx, 130, NL.title.name, textStyle(30, PALETTE.outline, { align: 'center', wordWrap: { width: 280 } }))
      .setOrigin(0.5);

    this.add.rectangle(cx, 270, 136, 136, Phaser.Display.Color.HexStringToColor(PALETTE.outline).color);
    this.add.image(cx, 270, AVATAR).setDisplaySize(128, 128);
    [60, 260].forEach((x) => tile(this, 'zomer', x, 360, TILES_FRAME.sunflower));
    [100, 220].forEach((x) => tile(this, 'zomer', x, 372, TILES_FRAME.wetPlant));

    const prompt = this.add
      .text(cx, 460, progress().phase === 'intro' ? NL.title.tap : NL.title.resume, textStyle(18))
      .setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.listenForStart(prompt);
  }

  // A short tap starts the game. Holding for 3 seconds clears the save instead,
  // so the game can be handed over fresh.
  private listenForStart(prompt: Phaser.GameObjects.Text) {
    let holdTimer: Phaser.Time.TimerEvent | undefined;
    let didReset = false;

    this.input.on('pointerdown', () => {
      didReset = false;
      holdTimer?.remove();
      holdTimer = this.time.delayedCall(RESET_HOLD_MS, () => {
        didReset = true;
        reset();
        prompt.setText(NL.title.reset);
        this.time.delayedCall(1200, () => prompt.setText(NL.title.tap));
      });
    });

    this.input.on('pointerup', () => {
      holdTimer?.remove();
      if (didReset) return;
      this.input.removeAllListeners();
      prompt.setVisible(false);
      this.start();
    });
  }

  private start() {
    const current = progress();
    if (current.phase !== 'intro') {
      fadeTo(this, sceneFor(current));
      return;
    }
    new DialogueBox(this).show(NL.intro, () => {
      dispatch('introDone');
      fadeTo(this, 'Round');
    });
  }
}
