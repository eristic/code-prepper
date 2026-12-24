export type FlashLang = 'python' | 'typescript';
export type Stage = 'starter' | 'easy' | 'moderate' | 'helpers' | 'advanced' | 'multiline';

export interface Card {
  /** Unique across every deck, e.g. "py-03-negative-index". */
  id: string;
  /**
   * output: type what the code prints (or, with verify 'compile', the type it produces).
   * fill:   type what replaces the ___ in the code.
   * recall: name the keyword, method or term. Not machine-checked.
   */
  kind: 'output' | 'fill' | 'recall';
  /** One line of plain text shown above the code. */
  prompt: string;
  code?: string;
  /** Every answer that counts as right. The first is shown when the card is missed. */
  accept: string[];
  /** One or two sentences shown when the card is missed. */
  explain: string;
  /** fill cards that run: what the code prints once the blank is filled. Shown on the card. */
  expect?: string;
  /** Default: 'run' for output and fill cards, 'manual' for recall. */
  verify?: 'run' | 'compile' | 'manual';
  /** Hidden code appended when the card is verified. May hold the ___ instead of `code`. */
  check?: string;
  /** TypeScript only: skip the typecheck, for cards about JavaScript that TypeScript rejects. */
  loose?: boolean;
}

export interface FlashLevel {
  lang: FlashLang;
  /** 1-based position on the road. */
  order: number;
  stage: Stage;
  title: string;
  cards: Card[];
}

export const STAGE_NAMES: Record<Stage, string> = {
  starter: 'Starter',
  easy: 'Easy',
  moderate: 'Moderate',
  helpers: 'JavaScript helpers',
  advanced: 'Advanced',
  multiline: 'Multi-line',
};

export const LANG_NAMES: Record<FlashLang, string> = { python: 'Python', typescript: 'TypeScript' };

export const CARDS_PER_LEVEL = 5;
