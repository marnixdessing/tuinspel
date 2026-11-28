import Phaser from 'phaser';
import { CELL } from '../config/layout';
import { SEASONS, tilesKey } from '../config/seasons';

export class Hello extends Phaser.Scene {
  constructor() {
    super('Hello');
  }

  create() {
    const frames = [0, 15, 27, 39, 42, 30, 2, 105];
    SEASONS.forEach((season, row) => {
      frames.forEach((frame, col) => {
        this.add.image(CELL / 2 + col * CELL, CELL + row * CELL * 1.5, tilesKey(season), frame).setScale(2);
      });
    });
    ['bird-1', 'bird-2', 'feeder', 'drop'].forEach((key, i) => {
      this.add.image(CELL + i * CELL * 1.5, CELL * 8, key).setScale(2);
    });
    this.add.image(CELL * 7, CELL * 9, 'post').setScale(2);
    this.add.image(CELL * 3, CELL * 12, 'avatar');
  }
}
