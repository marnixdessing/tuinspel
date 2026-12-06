import { describe, expect, it } from 'vitest';
import { PASSWORDS } from '../config/rounds';
import { isPassword, normalizePassword } from './password';

describe('normalizePassword', () => {
  it('ignores case, spaces and accents', () => {
    expect(normalizePassword(' Vleer muis ')).toBe('vleermuis');
    expect(normalizePassword('ÉCOLOOG')).toBe('ecoloog');
  });
});

describe('isPassword', () => {
  it('accepts each password', () => {
    for (const password of PASSWORDS) expect(isPassword(password)).toBe(true);
  });

  it('accepts them typed loosely', () => {
    expect(isPassword('MultiTool')).toBe(true);
    expect(isPassword('multi tool')).toBe(true);
    expect(isPassword('blóembol ')).toBe(true);
  });

  it('refuses anything else', () => {
    expect(isPassword('')).toBe(false);
    expect(isPassword('   ')).toBe(false);
    expect(isPassword('vleer')).toBe(false);
    expect(isPassword('vleermuizen')).toBe(false);
    expect(isPassword('tuin')).toBe(false);
  });
});
