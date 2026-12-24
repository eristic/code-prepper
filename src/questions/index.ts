import type { Level, Question, QuestionMeta } from '../types';

// A question is a folder. To add one, copy an existing folder, change its
// contents, and it shows up here automatically.
//
//   <id>/meta.ts          title, track, language, editable files
//   <id>/levels/N.md      the task for level N
//   <id>/hints/N.md       hints for level N separated by lines of "---";
//                         the last block is the level's solution
//   <id>/starter/*        files the candidate starts with
//   <id>/solution/*       reference solution that passes every level
//   <id>/tests/levelN.*   hidden tests for level N

const metas = import.meta.glob<QuestionMeta>('./*/meta.ts', { eager: true, import: 'default' });
const raw = import.meta.glob<string>(
  ['./*/levels/*', './*/hints/*', './*/starter/*', './*/solution/*', './*/tests/*'],
  { eager: true, query: '?raw', import: 'default' },
);

function filesIn(id: string, folder: string): Record<string, string> {
  const prefix = `./${id}/${folder}/`;
  const out: Record<string, string> = {};
  for (const [path, src] of Object.entries(raw)) {
    if (path.startsWith(prefix)) out[path.slice(prefix.length)] = src;
  }
  return out;
}

function byLevel(files: Record<string, string>): string[] {
  return Object.entries(files)
    .map(([name, src]) => [Number(name.match(/(\d+)/)?.[1] ?? 0), src] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, src]) => src);
}

function build(meta: QuestionMeta): Question {
  const specs = byLevel(filesIn(meta.id, 'levels'));
  const hints = byLevel(filesIn(meta.id, 'hints'));
  const tests = byLevel(filesIn(meta.id, 'tests'));
  const levels: Level[] = specs.map((spec, i) => {
    const blocks = (hints[i] ?? '').split(/\n---\n/).map((b) => b.trim()).filter(Boolean);
    return {
      spec,
      hints: blocks.slice(0, -1),
      solution: blocks[blocks.length - 1] ?? '',
      tests: tests[i] ?? '',
    };
  });
  return { ...meta, levels, starter: filesIn(meta.id, 'starter'), solution: filesIn(meta.id, 'solution') };
}

export const questions: Question[] = Object.values(metas)
  .map(build)
  .sort((a, b) => a.track.localeCompare(b.track) || a.title.localeCompare(b.title));

export function getQuestion(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}
