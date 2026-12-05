import Phaser from 'phaser';
import { NL } from '../i18n/nl';

// A real text input on top of the canvas, so the phone shows its own keyboard.
// Phaser keeps it in place and scales it with the game. The look is in style.css.
export class PasswordField extends Phaser.GameObjects.DOMElement {
  private readonly field: HTMLInputElement;
  private readonly baseX: number;

  constructor(scene: Phaser.Scene, x: number, y: number, onEnter: () => void, onType: () => void) {
    const input = document.createElement('input');
    input.className = 'password';
    input.type = 'text';
    input.placeholder = NL.roundEnd.placeholder;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('enterkeyhint', 'go');
    input.setAttribute('aria-label', NL.roundEnd.placeholder);
    super(scene, x, y, input);
    this.field = input;
    this.baseX = x;

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) onEnter();
    });
    input.addEventListener('input', onType);
    scene.add.existing(this);
  }

  get value() {
    return this.field.value;
  }

  // Closes the phone's keyboard.
  blur() {
    this.field.blur();
  }

  shake() {
    this.scene.tweens.killTweensOf(this);
    this.setX(this.baseX);
    this.scene.tweens.add({ targets: this, x: this.baseX + 8, duration: 50, yoyo: true, repeat: 3 });
  }
}
