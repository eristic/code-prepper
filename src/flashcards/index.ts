import type { FlashLang, FlashLevel } from './types';

// A level is one file: decks/<lang>/NN-slug.ts, default-exporting a FlashLevel
// with a pool of at least 10 cards, ordered from simpler to harder. Add a file and it appears on the road.
// `npm run verify:cards` checks every card's answer by running its code.

const files = import.meta.glob<FlashLevel>('./decks/*/*.ts', { eager: true, import: 'default' });

const all = Object.values(files);

export function levelsFor(lang: FlashLang): FlashLevel[] {
  return all.filter((l) => l.lang === lang).sort((a, b) => a.order - b.order);
}

export function isFlashLang(value: string | undefined): value is FlashLang {
  return value === 'python' || value === 'typescript';
}
