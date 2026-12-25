import type { Question } from '../types';

export interface Progress {
  files: Record<string, string>;
  /** Highest level the candidate may work on (1-based). */
  unlocked: number;
  passed: boolean[];
  hints: number[];
  solutionShown: boolean[];
  /** Clock reading when each level first passed, or null. */
  splits: (number | null)[];
  elapsedMs: number;
  started: boolean;
  paused: boolean;
  finished: boolean;
}

export interface Best {
  levels: number;
  elapsedMs: number;
  hints: number;
  splits?: (number | null)[];
}

// Keeps the old app name so existing saved progress still loads.
const key = (id: string) => `code-prepper:v1:progress:${id}`;
const bestKey = (id: string) => `code-prepper:v1:best:${id}`;

export function freshProgress(q: Question): Progress {
  const n = q.levels.length;
  return {
    files: { ...q.starter },
    unlocked: 1,
    passed: Array(n).fill(false),
    hints: Array(n).fill(0),
    solutionShown: Array(n).fill(false),
    splits: Array(n).fill(null),
    elapsedMs: 0,
    started: false,
    paused: false,
    finished: false,
  };
}

function read<T>(k: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null');
  } catch {
    return null;
  }
}

export function loadProgress(q: Question): Progress {
  const saved = read<Progress>(key(q.id));
  if (!saved || typeof saved !== 'object' || !saved.files) return freshProgress(q);
  // Make sure files added to a question later still appear.
  return { ...freshProgress(q), ...saved, files: { ...q.starter, ...saved.files } };
}

export function attemptState(id: string): 'none' | 'active' | 'finished' {
  const saved = read<Progress>(key(id));
  if (!saved?.started) return 'none';
  return saved.finished ? 'finished' : 'active';
}

export function saveProgress(id: string, progress: Progress) {
  try {
    localStorage.setItem(key(id), JSON.stringify(progress));
  } catch {
    /* storage full or blocked: the session still works, it just is not saved */
  }
}

export function clearProgress(id: string) {
  localStorage.removeItem(key(id));
}

export function loadBest(id: string): Best | null {
  return read<Best>(bestKey(id));
}

/** Keeps the better of the stored and the new attempt: more levels, then fewer hints, then less time. */
export function recordBest(id: string, progress: Progress): Best {
  const attempt: Best = {
    levels: progress.passed.filter(Boolean).length,
    elapsedMs: progress.elapsedMs,
    hints: totalHints(progress),
    splits: progress.splits,
  };
  const old = loadBest(id);
  const better =
    !old ||
    attempt.levels > old.levels ||
    (attempt.levels === old.levels &&
      (attempt.hints < old.hints || (attempt.hints === old.hints && attempt.elapsedMs < old.elapsedMs)));
  const best = better ? attempt : old;
  localStorage.setItem(bestKey(id), JSON.stringify(best));
  return best;
}

/** Hints revealed, counting a revealed solution as one more. */
export function totalHints(p: Progress): number {
  return p.hints.reduce((a, b) => a + b, 0) + p.solutionShown.filter(Boolean).length;
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
