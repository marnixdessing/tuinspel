import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/layout';
import { PALETTE } from '../config/palette';
import { NAME } from '../i18n/nl';
import { AVATAR } from '../config/assets';
import { textStyle } from './text';

const MARGIN = 8;
const HEIGHT = 150;
const PORTRAIT = 64;
const CHAR_DELAY = 28;

function color(hex: string) {
  return Phaser.Display.Color.HexStringToColor(hex).color;
}

// Bottom-of-screen box with Marko's portrait. Tap once to show the whole line,
// tap again for the next one. Calls onDone after the last line.
export class DialogueBox extends Phaser.GameObjects.Container {
  private readonly lineText: Phaser.GameObjects.Text;
  private readonly more: Phaser.GameObjects.Triangle;
  private lines: string[] = [];
  private index = 0;
  private shown = 0;
  private typing?: Phaser.Time.TimerEvent;
  private onDone?: () => void;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, GAME_HEIGHT - HEIGHT - MARGIN);
    const width = GAME_WIDTH - MARGIN * 2;

    const panel = scene.add.graphics();
    panel.fillStyle(color(PALETTE.outline));
    panel.fillRoundedRect(MARGIN, 0, width, HEIGHT, 10);
    panel.fillStyle(color(PALETTE.soilLight));
    panel.fillRoundedRect(MARGIN + 4, 4, width - 8, HEIGHT - 8, 7);

    const px = MARGIN + 14;
    const py = 30;
    panel.fillStyle(color(PALETTE.outline));
    panel.fillRect(px - 3, py - 3, PORTRAIT + 6, PORTRAIT + 6);
    const portrait = scene.add.image(px, py, AVATAR).setOrigin(0).setDisplaySize(PORTRAIT, PORTRAIT);
    const name = scene.add.text(px + PORTRAIT / 2, py + PORTRAIT + 8, NAME, textStyle(15)).setOrigin(0.5, 0);

    const textX = px + PORTRAIT + 14;
    this.lineText = scene.add.text(textX, 16, '', textStyle(16, undefined, {
      wordWrap: { width: GAME_WIDTH - MARGIN - 14 - textX, useAdvancedWrap: true },
      lineSpacing: 4,
    }));
    this.more = scene.add
      .triangle(MARGIN + width - 18, HEIGHT - 18, 0, 0, 12, 0, 6, 8, color(PALETTE.outline))
      .setVisible(false);
    scene.tweens.add({ targets: this.more, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });

    this.add([panel, portrait, name, this.lineText, this.more]);
    this.setDepth(100).setVisible(false);
    scene.add.existing(this);
  }

  show(lines: string[], onDone: () => void) {
    this.lines = lines;
    this.index = 0;
    this.onDone = onDone;
    this.setVisible(true);
    this.startLine();
    // Wait for the tap that opened the box to finish, so it doesn't skip the first line.
    this.scene.time.delayedCall(0, () => this.scene.input.on('pointerdown', this.advance, this));
  }

  private startLine() {
    const line = this.lines[this.index];
    this.shown = 0;
    this.lineText.setText('');
    this.more.setVisible(false);
    this.typing?.remove();
    this.typing = this.scene.time.addEvent({
      delay: CHAR_DELAY,
      repeat: line.length - 1,
      callback: () => {
        this.shown++;
        this.lineText.setText(line.slice(0, this.shown));
        if (this.shown === line.length) this.more.setVisible(true);
      },
    });
  }

  private advance() {
    const line = this.lines[this.index];
    if (this.shown < line.length) {
      this.typing?.remove();
      this.shown = line.length;
      this.lineText.setText(line);
      this.more.setVisible(true);
      return;
    }
    this.index++;
    if (this.index < this.lines.length) {
      this.startLine();
      return;
    }
    this.scene.input.off('pointerdown', this.advance, this);
    this.setVisible(false);
    this.onDone?.();
  }
}
