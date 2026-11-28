import Phaser from 'phaser';
import { SPOTS } from '../config/garden';
import { spriteKey, tilesKey, type Season } from '../config/seasons';
import { TILES_FRAME } from '../config/tiles';
import type { GardenLook, Moestuin } from './gardenState';

const SHED = { x: 258, y: 232 };
const POST = { x: 196, y: 252 };
// End of the post's arm: column 20 of the 24 x 32 sprite, drawn at 2x.
const HOOK = { x: POST.x + (20.5 - 12) * 2, y: POST.y - 32 + 10 };
const PLOT = 32;

// What grows on each plot: a tile from the pack, a drawn sprite, or nothing.
const PLANT: Record<Moestuin, { frame: number } | { sprite: string; dy: number } | undefined> = {
  dry: { frame: TILES_FRAME.dryPlant },
  green: { frame: TILES_FRAME.wetPlant },
  corn: { frame: TILES_FRAME.cornRipe },
  planted: { sprite: 'mound', dy: 8 },
  empty: undefined,
  tulips: { sprite: 'tulip', dy: -4 },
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
    if (plant && 'frame' in plant) add(tile(scene, 'zomer', x, y, plant.frame));
    if (plant && 'sprite' in plant) add(scene.add.image(x, y + plant.dy, spriteKey(plant.sprite, season)).setScale(2));
  }

  return map;
}
