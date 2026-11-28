import Phaser from 'phaser';
import { SPOTS, type Spot } from '../config/garden';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';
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

const ZOOM = 2.5;
const ZOOM_MS = 700;
const FADE_MS = 220;

// One round: the garden with the problem dialogue, the minigame, then the
// garden again (now fixed) with the success dialogue, then the end screen.
export class Round extends Phaser.Scene {
  constructor() {
    super('Round');
  }

  create() {
    fadeIn(this);
    const { round } = progress();
    const { season, minigame, spot } = ROUNDS[round];
    const text = NL.seasons[season];
    const cx = GAME_WIDTH / 2;

    drawGarden(this, season);
    const before = drawGardenMap(this, gardenLook(round, false));

    const header = [
      this.add.text(cx, 84, text.title, textStyle(26, PALETTE.outline)).setOrigin(0.5),
      this.add.text(cx, 108, NL.roundLabel(round + 1, ROUNDS.length), textStyle(13)).setOrigin(0.5),
    ];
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
      say: (lines, done) => {
        hint.setText('');
        dialogue.show(lines, done);
      },
      complete: () => {
        if (completed) return;
        completed = true;
        hint.setText('');
        this.time.delayedCall(900, () =>
          this.zoomOut(
            spot,
            header,
            () => {
              this.children.list
                .filter((o) => !sceneBeforeGame.has(o))
                .forEach((o) => (o as Phaser.GameObjects.Image).setVisible(false));
              drawGardenMap(this, gardenLook(round, true));
            },
            () =>
              dialogue.show(text.end, () => {
                dispatch('roundDone');
                fadeTo(this, 'RoundEnd');
              }),
          ),
        );
      },
    });

    dialogue.show(text.start, () =>
      this.zoomIn(
        spot,
        header,
        () => {
          before.setVisible(false);
          sceneBeforeGame = new Set(this.children.list);
          game.start();
        },
        () => hint.setText(text.hint),
      ),
    );
  }

  // Zoom the camera into the minigame's spot in the garden, then fade over to
  // the minigame itself.
  private zoomIn(spot: Spot, header: Phaser.GameObjects.Text[], swap: () => void, done: () => void) {
    const camera = this.cameras.main;
    const { x, y } = SPOTS[spot];
    header.forEach((h) => h.setAlpha(0));
    camera.pan(x, y, ZOOM_MS, 'Sine.easeInOut');
    camera.zoomTo(ZOOM, ZOOM_MS, 'Sine.easeInOut');
    camera.once(Phaser.Cameras.Scene2D.Events.ZOOM_COMPLETE, () => {
      camera.fadeOut(FADE_MS, 0, 0, 0);
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        swap();
        camera.setZoom(1).centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
        header.forEach((h) => h.setAlpha(1));
        camera.fadeIn(FADE_MS, 0, 0, 0);
        camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, done);
      });
    });
  }

  // Fade from the finished minigame to a close-up of the same spot in the
  // garden, then zoom back out to the whole garden.
  private zoomOut(spot: Spot, header: Phaser.GameObjects.Text[], swap: () => void, done: () => void) {
    const camera = this.cameras.main;
    const { x, y } = SPOTS[spot];
    camera.fadeOut(FADE_MS, 0, 0, 0);
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      swap();
      header.forEach((h) => h.setAlpha(0));
      camera.setZoom(ZOOM).centerOn(x, y);
      camera.fadeIn(FADE_MS, 0, 0, 0);
      camera.once(Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE, () => {
        camera.pan(GAME_WIDTH / 2, GAME_HEIGHT / 2, ZOOM_MS, 'Sine.easeInOut');
        camera.zoomTo(1, ZOOM_MS, 'Sine.easeInOut');
        camera.once(Phaser.Cameras.Scene2D.Events.ZOOM_COMPLETE, () => {
          header.forEach((h) => h.setAlpha(1));
          done();
        });
      });
    });
  }
}
