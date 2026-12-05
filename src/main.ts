import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config/layout';
import { NL } from './i18n/nl';
import { Boot } from './scenes/Boot';
import { Final } from './scenes/Final';
import { Minigames } from './scenes/Minigames';
import { Round } from './scenes/Round';
import { RoundEnd } from './scenes/RoundEnd';
import { Title } from './scenes/Title';

document.querySelector('#rotate p')!.textContent = NL.rotate;

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  dom: { createContainer: true },
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#84c669',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [Boot, Title, Round, RoundEnd, Final, Minigames],
});
