import Phaser from 'phaser';
import { spriteKey, tilesKey, type Season } from '../config/seasons';
import { TILES_FRAME } from '../config/tiles';
import type { GardenLook, Moestuin } from './gardenState';

export type Spot = 'moestuin' | 'schuurtje' | 'tree';

// Where things stand in the garden, in game coordinates. The zoom into a
// minigame centres on these.
export const SPOTS: Record<Spot, { x: number; y: number }> = {
  tree: { x: 62, y: 250 },
  schuurtje: { x: 226, y: 245 },
  moestuin: { x: 160, y: 348 },
};

const SHED = { x: 258, y: 232 };
const POST = { x: 196, y: 252 };
// End of the post's arm: column 20 of the 24 x 32 sprite, drawn at 2x.
const HOOK = { x: POST.x + (20.5 - 12) * 2, y: POST.y - 32 + 10 };
const PLOT = 32;

const PLANT: Record<Moestuin, number | undefined> = {
  dry: TILES_FRAME.dryPlant,
  green: TILES_FRAME.wetPlant,
  corn: TILES_FRAME.cornRipe,
  empty: undefined,
  seedlings: TILES_FRAME.seedling,
};

function tile(scene: Phaser.Scene, season: Season, x: number, y: number, frame: number, scale = 2) {
  return scene.add.image(x, y, tilesKey(season), frame).setScale(scale);
}

// The garden every screen shares: tree, schuurtje with feeder post, moestuin.
export function drawGardenMap(scene: Phaser.Scene, look: GardenLook): Phaser.GameObjects.Container {
  const { season } = look;
  const map = scene.add.container(0, 0);
  const add = (...items: Phaser.GameObjects.GameObject[]) => map.add(items);

  if (season !== 'winter') {
    add(tile(scene, season, 24, 330, TILES_FRAME.sunflower), tile(scene, season, 296, 334, TILES_FRAME.sunflower));
  }
  add(
    tile(scene, season, 36, 372, TILES_FRAME.bush),
    tile(scene, season, 288, 378, TILES_FRAME.bush),
    tile(scene, season, 118, 268, TILES_FRAME.stones),
    tile(scene, season, 232, 300, TILES_FRAME.stones),
  );

  add(
    look.tree === 'full'
      ? tile(scene, season, SPOTS.tree.x, SPOTS.tree.y, TILES_FRAME.pine, 5)
      : tile(scene, season, SPOTS.tree.x, SPOTS.tree.y + 26, TILES_FRAME.stump, 3),
  );

  add(scene.add.image(SHED.x, SHED.y, spriteKey('shed', season)).setScale(3));
  add(scene.add.image(POST.x, POST.y, spriteKey('post', season)).setScale(2));
  if (look.feeder) {
    add(scene.add.image(HOOK.x, HOOK.y + 17, 'feeder').setScale(2));
    add(scene.add.image(HOOK.x - 22, HOOK.y + 52, 'bird-2').setScale(2));
    add(scene.add.image(HOOK.x + 18, HOOK.y + 58, 'bird-2').setScale(2).setFlipX(true));
  }

  const plant = PLANT[look.moestuin];
  for (let i = 0; i < 6; i++) {
    const x = SPOTS.moestuin.x + ((i % 3) - 1) * PLOT;
    const y = SPOTS.moestuin.y + (Math.floor(i / 3) - 0.5) * PLOT;
    add(tile(scene, season, x, y + 4, TILES_FRAME.soil));
    if (plant !== undefined) add(tile(scene, 'zomer', x, y, plant));
  }

  return map;
}
