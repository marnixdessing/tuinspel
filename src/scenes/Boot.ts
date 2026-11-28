import Phaser from 'phaser';
import { AVATAR, FONT_URL, PARTICLE, PARTICLE_COLORS, TILES } from '../config/assets';
import { SEASON_LOOK, SEASONS, spriteKey, tilesKey } from '../config/seasons';
import { SPRITE_COLORS, SPRITES } from '../config/sprites';
import { TILE } from '../config/layout';
import { swapColors } from '../gfx/paletteSwap';
import { pixelSprite } from '../gfx/pixelSprite';
import { FONT_KEY } from '../ui/text';


export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.spritesheet(TILES, 'assets/kenney-tiny-farm/tilemap_packed.png', {
      frameWidth: TILE,
      frameHeight: TILE,
    });
    this.load.image(AVATAR, 'assets/avatar.png');
    this.load.font(FONT_KEY, FONT_URL);
  }

  create() {
    this.buildSeasonSheets();
    this.buildSprites();
    this.buildParticle();
    this.scene.start('Title');
  }

  private buildSeasonSheets() {
    const source = this.textures.get(TILES).getSourceImage() as HTMLImageElement;
    const { width, height } = source;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(source, 0, 0);
    const original = ctx.getImageData(0, 0, width, height);

    for (const season of SEASONS) {
      const swapped = swapColors(original.data, SEASON_LOOK[season].swap);
      const texture = this.textures.createCanvas(tilesKey(season), width, height)!;
      texture.context.putImageData(new ImageData(swapped, width, height), 0, 0);
      texture.refresh();
      const columns = width / TILE;
      const count = columns * (height / TILE);
      for (let i = 0; i < count; i++) {
        texture.add(i, 0, (i % columns) * TILE, Math.floor(i / columns) * TILE, TILE, TILE);
      }
    }
  }

  private buildSprites() {
    for (const [key, rows] of Object.entries(SPRITES)) {
      const { width, height, pixels } = pixelSprite(rows, SPRITE_COLORS);
      this.addPixels(key, width, height, pixels);
      for (const season of SEASONS) {
        this.addPixels(spriteKey(key, season), width, height, swapColors(pixels, SEASON_LOOK[season].swap));
      }
    }
  }

  // One 2 x 2 frame per colour, named after the colour, so particles don't
  // depend on tinting (which the canvas renderer doesn't support).
  private addPixels(key: string, width: number, height: number, pixels: Uint8ClampedArray<ArrayBuffer>) {
    const texture = this.textures.createCanvas(key, width, height)!;
    texture.context.putImageData(new ImageData(pixels, width, height), 0, 0);
    texture.refresh();
  }

  private buildParticle() {
    const texture = this.textures.createCanvas(PARTICLE, PARTICLE_COLORS.length * 2, 2)!;
    PARTICLE_COLORS.forEach((hex, i) => {
      texture.context.fillStyle = hex;
      texture.context.fillRect(i * 2, 0, 2, 2);
      texture.add(hex, 0, i * 2, 0, 2, 2);
    });
    texture.refresh();
  }
}
