import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { ROUNDS } from '../config/rounds';
import { NL } from '../i18n/nl';
import { MINIGAMES } from '../minigames';
import { dispatch, progress } from '../state/store';
import { DialogueBox } from '../ui/DialogueBox';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { textStyle } from '../ui/text';

// One round: problem dialogue, minigame, success dialogue, then the end screen.
export class Round extends Phaser.Scene {
  constructor() {
    super('Round');
  }

  create() {
    fadeIn(this);
    const { round } = progress();
    const { season, minigame } = ROUNDS[round];
    const text = NL.seasons[season];
    const cx = GAME_WIDTH / 2;

    drawGarden(this, season);

    this.add.text(cx, 84, text.title, textStyle(26, PALETTE.outline)).setOrigin(0.5);
    this.add.text(cx, 108, NL.roundLabel(round + 1, ROUNDS.length), textStyle(13)).setOrigin(0.5);
    const hint = this.add
      .text(cx, 138, '', textStyle(14, PALETTE.outline, { align: 'center', wordWrap: { width: 290 } }))
      .setOrigin(0.5)
      .setDepth(50);

    const dialogue = new DialogueBox(this);
    let completed = false;
    const game = new MINIGAMES[minigame]({
      scene: this,
      season,
      setHint: (value) => hint.setText(value),
      complete: () => {
        if (completed) return;
        completed = true;
        hint.setText('');
        this.time.delayedCall(900, () =>
          dialogue.show(text.end, () => {
            dispatch('roundDone');
            fadeTo(this, 'RoundEnd');
          }),
        );
      },
    });

    dialogue.show(text.start, () => {
      hint.setText(text.hint);
      game.start();
    });
  }
}
