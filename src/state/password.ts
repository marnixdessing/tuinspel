import { PASSWORDS } from '../config/rounds';

// Typed on a phone, so case, stray spaces and accents shouldn't matter.
export function normalizePassword(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function isPassword(input: string): boolean {
  const typed = normalizePassword(input);
  return typed !== '' && PASSWORDS.some((password) => normalizePassword(password) === typed);
}
