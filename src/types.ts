export type Track = 'frontend' | 'backend';
export type Language = 'python' | 'react';

export interface QuestionMeta {
  id: string;
  title: string;
  track: Track;
  language: Language;
  minutes: number;
  summary: string;
  tags: string[];
  /** Editable files, in tab order. */
  files: string[];
}

export interface Level {
  spec: string;
  hints: string[];
  solution: string;
  /** Hidden test source for this level. */
  tests: string;
}

export interface Question extends QuestionMeta {
  levels: Level[];
  starter: Record<string, string>;
  solution: Record<string, string>;
}

export interface TestResult {
  level: number;
  name: string;
  status: 'pass' | 'fail' | 'error';
  message?: string;
}

export interface RunResult {
  results: TestResult[];
  /** Captured print()/console output. */
  output: string;
  /** Set when the code could not be run at all (syntax error, timeout...). */
  fatal?: string;
}

export interface TestInput {
  level: number;
  src: string;
}
