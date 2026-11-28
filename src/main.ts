import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config/layout';
import { Boot } from './scenes/Boot';
import { Hello } from './scenes/Hello';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#84c669',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 2 },
  scene: [Boot, Hello],
});
