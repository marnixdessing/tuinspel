import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { ROUNDS } from '../config/rounds';
import { drawGardenMap } from '../garden/GardenMap';
import { gardenLook } from '../garden/gardenState';
import { NL } from '../i18n/nl';
import { MINIGAMES } from '../minigames';
import { dispatch, progress } from '../state/store';
import { DialogueBox } from '../ui/DialogueBox';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { textStyle } from '../ui/text';

// One round: the garden with the problem dialogue, the minigame, then the
// garden again (now fixed) with the success dialogue, then the end screen.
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
    const before = drawGardenMap(this, gardenLook(round, false));

    this.add.text(cx, 84, text.title, textStyle(26, PALETTE.outline)).setOrigin(0.5);
    this.add.text(cx, 108, NL.roundLabel(round + 1, ROUNDS.length), textStyle(13)).setOrigin(0.5);
    const hint = this.add
      .text(cx, 138, '', textStyle(14, PALETTE.outline, { align: 'center', wordWrap: { width: 290 } }))
      .setOrigin(0.5)
      .setDepth(50);

    const dialogue = new DialogueBox(this);
    // Everything that exists before the minigame starts; whatever the minigame
    // adds after this is hidden again when it's done.
    let sceneBeforeGame: Set<Phaser.GameObjects.GameObject> = new Set();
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
          this.swapView(() => {
            this.children.list.filter((o) => !sceneBeforeGame.has(o)).forEach((o) => (o as Phaser.GameObjects.Image).setVisible(false));
            drawGardenMap(this, gardenLook(round, true));
          }, () =>
            dialogue.show(text.end, () => {
              dispatch('roundDone');
              fadeTo(this, 'RoundEnd');
            }),
          ),
        );
      },
    });

    dialogue.show(text.start, () =>
      this.swapView(() => {
        before.setVisible(false);
        sceneBeforeGame = new Set(this.children.list);
        game.start();
      }, () => hint.setText(text.hint)),
    );
  }

  private swapView(swap: () => void, done: () => void) {
    const camera = this.cameras.main;
    camera.fadeOut(200, 0, 0, 0);
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      swap();
      camera.fadeIn(250, 0, 0, 0);
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, done);
    });
  }
}
