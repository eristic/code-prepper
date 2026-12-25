import type { FlashLang } from '../flashcards/types';

export interface FlashProgress {
  /** Number of levels passed; the player is on level passed + 1. */
  passed: number;
  /** How often each card has been missed, net of later correct answers. */
  misses: Record<string, number>;
}

// Keeps the old app name so existing saved progress still loads.
const key = (lang: FlashLang) => `code-prepper:v2:flash:${lang}`;

export function loadFlash(lang: FlashLang): FlashProgress {
  try {
    const saved = JSON.parse(localStorage.getItem(key(lang)) ?? 'null');
    if (saved && typeof saved.passed === 'number') return { passed: saved.passed, misses: saved.misses ?? {} };
  } catch {
    /* unreadable: start over */
  }
  return { passed: 0, misses: {} };
}

export function saveFlash(lang: FlashLang, progress: FlashProgress) {
  try {
    localStorage.setItem(key(lang), JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the game still works, it just is not saved */
  }
}

export function clearFlash(lang: FlashLang) {
  localStorage.removeItem(key(lang));
}
