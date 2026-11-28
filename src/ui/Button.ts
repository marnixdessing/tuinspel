import Phaser from 'phaser';
import { PALETTE } from '../config/palette';
import { textStyle } from './text';

const WIDTH = 240;
const HEIGHT = 52;

export class Button extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, label: string, onTap: () => void) {
    super(scene, x, y);

    const face = scene.add.graphics();
    const draw = (pressed: boolean) => {
      const drop = pressed ? 0 : 4;
      face.clear();
      face.fillStyle(Phaser.Display.Color.HexStringToColor(PALETTE.outline).color);
      face.fillRoundedRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT + 4, 8);
      face.fillStyle(Phaser.Display.Color.HexStringToColor(pressed ? PALETTE.grassDark : PALETTE.leaf).color);
      face.fillRoundedRect(-WIDTH / 2 + 3, -HEIGHT / 2 + 3 + (4 - drop), WIDTH - 6, HEIGHT - 6, 6);
      text.setY(4 - drop - 1);
    };
    const text = scene.add.text(0, 0, label, textStyle(20, PALETTE.white)).setOrigin(0.5);
    this.add([face, text]);
    draw(false);

    this.setSize(WIDTH, HEIGHT + 8);
    this.setInteractive({ useHandCursor: true });
    // Only a press that started on the button counts, so a tap that ends on it
    // (for example the last tap of a dialogue) doesn't trigger it.
    let pressed = false;
    this.on('pointerdown', () => {
      pressed = true;
      draw(true);
    });
    this.on('pointerout', () => {
      pressed = false;
      draw(false);
    });
    this.on('pointerup', () => {
      draw(false);
      if (!pressed) return;
      pressed = false;
      onTap();
    });

    scene.add.existing(this);
  }
}
