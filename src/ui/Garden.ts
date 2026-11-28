import Phaser from 'phaser';
import { CELL, GAME_WIDTH } from '../config/layout';
import { SEASON_LOOK, tilesKey, type Season } from '../config/seasons';
import { TILES_FRAME } from '../config/tiles';

const TREE_ROW = [TILES_FRAME.pine, TILES_FRAME.pineSmall, TILES_FRAME.pine, TILES_FRAME.bush, TILES_FRAME.pine];
const WINTER_TREE_ROW = [TILES_FRAME.pine, TILES_FRAME.bareTree, TILES_FRAME.pine, TILES_FRAME.bareTreeTall, TILES_FRAME.pine];

export function tile(scene: Phaser.Scene, season: Season, x: number, y: number, frame: number) {
  return scene.add.image(x, y, tilesKey(season), frame).setScale(2);
}

// Season-coloured ground with a row of trees along the top edge. The middle
// of the screen stays free for the minigame.
export function drawGarden(scene: Phaser.Scene, season: Season) {
  const { ground, tint } = SEASON_LOOK[season];
  scene.cameras.main.setBackgroundColor(ground);
  // The bars around the canvas on tall phones blend in with the ground.
  document.body.style.background = ground;

  const row = season === 'winter' || season === 'herfst' ? WINTER_TREE_ROW : TREE_ROW;
  for (let col = 0; col < GAME_WIDTH / CELL; col++) {
    tile(scene, season, CELL / 2 + col * CELL, CELL / 2, row[col % row.length]).setDepth(-1);
    tile(scene, season, CELL + col * CELL, CELL, row[(col + 2) % row.length]).setDepth(-1);
  }

  if (tint !== 0xffffff) {
    scene.add.rectangle(0, 0, GAME_WIDTH, 10000, tint, 0.12).setOrigin(0).setDepth(90).setBlendMode(Phaser.BlendModes.MULTIPLY);
  }
}

export function fadeTo(scene: Phaser.Scene, key: string) {
  scene.input.enabled = false;
  scene.cameras.main.fadeOut(250, 0, 0, 0);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => scene.scene.start(key));
}

export function fadeIn(scene: Phaser.Scene) {
  scene.cameras.main.fadeIn(250, 0, 0, 0);
}
