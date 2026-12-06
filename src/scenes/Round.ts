import Phaser from 'phaser';
import { SPOTS, type Spot } from '../config/garden';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { FREE_PLAY, ROUNDS, type MinigameKey } from '../config/rounds';
import { drawGardenMap } from '../garden/GardenMap';
import { gardenLook } from '../garden/gardenState';
import { NL } from '../i18n/nl';
import { MINIGAMES } from '../minigames';
import { sceneFor } from '../state/flow';
import { dispatch, progress } from '../state/store';
import { DialogueBox } from '../ui/DialogueBox';
import { drawGarden, fadeIn, fadeTo } from '../ui/Garden';
import { textStyle } from '../ui/text';

const ZOOM = 2.5;
const ZOOM_MS = 700;
const FADE_MS = 220;

// One round: the garden with the problem dialogue, the minigames, then the
// garden again (now fixed) with the success dialogue, then the end screen
// (or the next round, when the build has no presents).
// With `free` set, it plays just that minigame from the menu, without the
// story and without touching the saved progress.
export class Round extends Phaser.Scene {
  constructor() {
    super('Round');
  }

  create(data: { free?: MinigameKey }) {
    fadeIn(this);
    const { free } = data;
    const round = free ? ROUNDS.findIndex((r) => r.season === FREE_PLAY[free].season) : progress().round;
    const { season, spot } = free ? FREE_PLAY[free] : ROUNDS[round];
    const minigames = free ? [free] : ROUNDS[round].minigames;
    const text = NL.seasons[season];
    const cx = GAME_WIDTH / 2;

    drawGarden(this, season);
    const before = drawGardenMap(this, gardenLook(round, false));

    const header = [
      this.add.text(cx, 84, free ? NL.menu.games[free] : text.title, textStyle(26, PALETTE.outline)).setOrigin(0.5),
      this.add.text(cx, 108, free ? '' : NL.roundLabel(round + 1, ROUNDS.length), textStyle(13)).setOrigin(0.5),
    ];
    const hint = this.add
      .text(cx, 138, '', textStyle(14, PALETTE.outline, { align: 'center', wordWrap: { width: 290 } }))
      .setOrigin(0.5)
      .setDepth(50);

    const dialogue = new DialogueBox(this);
    // Everything that exists before the first minigame starts; whatever the
    // minigames add after this is hidden again when the round is done.
    let sceneBeforeGames: Set<Phaser.GameObjects.GameObject> = new Set();

    const finish = () =>
      this.time.delayedCall(900, () =>
        this.zoomOut(
          spot,
          header,
          () => {
            this.addedSince(sceneBeforeGames).forEach((o) => (o as Phaser.GameObjects.Image).setVisible(false));
            drawGardenMap(this, gardenLook(round, true));
          },
          () =>
            free
              ? dialogue.show(NL.menu.done, () => fadeTo(this, 'Minigames'))
              : dialogue.show(text.end, () => {
                  fadeTo(this, sceneFor(dispatch('roundDone')));
                }),
        ),
      );

    const play = (index: number) => {
      const key = minigames[index];
      const sceneBeforeGame = new Set(this.children.list);
      let completed = false;
      new MINIGAMES[key]({
        scene: this,
        season,
        setHint: (value) => hint.setText(value),
        complete: () => {
          if (completed) return;
          completed = true;
          hint.setText('');
          if (index === minigames.length - 1) {
            finish();
            return;
          }
          this.time.delayedCall(500, () => {
            const previous = this.addedSince(sceneBeforeGame);
            this.tweens.add({
              targets: previous,
              alpha: 0,
              duration: 300,
              onComplete: () => previous.forEach((o) => (o as Phaser.GameObjects.Image).setVisible(false)),
            });
            const lines = NL.minigame.intro[minigames[index + 1]];
            if (lines) dialogue.show(lines, () => play(index + 1));
            else play(index + 1);
          });
        },
      }).start();
      hint.setText(NL.hints[key]);
    };

    const zoomIn = () =>
      this.zoomIn(spot, header, () => {
        before.setVisible(false);
        sceneBeforeGames = new Set(this.children.list);
        play(0);
      });
    if (free) zoomIn();
    else dialogue.show(text.start, zoomIn);
  }

  private addedSince(before: Set<Phaser.GameObjects.GameObject>) {
    return this.children.list.filter((o) => !before.has(o));
  }

  // Zoom the camera into the minigame's spot in the garden, then fade over to
  // the minigame itself.
  private zoomIn(spot: Spot, header: Phaser.GameObjects.Text[], swap: () => void) {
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
