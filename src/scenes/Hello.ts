import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';

export class Hello extends Phaser.Scene {
  constructor() {
    super('Hello');
  }

  create() {
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Hallo tuin! ëéï', { fontSize: '20px', color: '#3f2631' })
      .setOrigin(0.5);
  }
}
