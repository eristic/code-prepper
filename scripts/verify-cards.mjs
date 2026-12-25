// Checks every flash card in src/flashcards/decks.
//
//   node scripts/verify-cards.mjs            all decks
//   node scripts/verify-cards.mjs python/03  only deck files whose path contains the text
//
// Structure: at least 10 cards a level, unique ids, one ___ per fill card, and so on.
// Answers:   output cards are run and their output compared with accept[0];
//            fill cards are run once per accepted answer and compared with `expect`;
//            every TypeScript card is also typechecked with the answer in place.
// Python cards run with the local python3. recall cards are not machine-checked.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import util from 'node:util';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transform } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const decksDir = path.join(root, 'src', 'flashcards', 'decks');
const filters = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'code-feeder-cards-'));
const BLANK = '___';
const TYPE_HELPERS =
  'type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;\n' +
  'type Expect<T extends true> = T;\n';

async function load(file) {
  const js = (await transform(fs.readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm' })).code;
  const out = path.join(tmp, `mod-${Math.random().toString(36).slice(2)}.mjs`);
  fs.writeFileSync(out, js);
  return import(pathToFileURL(out).href);
}

const { normalize } = await load(path.join(root, 'src', 'flashcards', 'grade.ts'));

const problems = []; // { file, id, message }
const levels = [];
for (const lang of fs.readdirSync(decksDir).sort()) {
  const dir = path.join(decksDir, lang);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith('.ts')) continue;
    const rel = `${lang}/${name}`;
    if (filters.length && !filters.some((f) => rel.includes(f))) continue;
    try {
      const level = (await load(path.join(dir, name))).default;
      levels.push({ rel, lang, name, level });
    } catch (e) {
      problems.push({ file: rel, id: '-', message: `could not load: ${e.message}` });
    }
  }
}

const count = (text, part) => text.split(part).length - 1;
const verifyMode = (card) => card.verify ?? (card.kind === 'recall' ? 'manual' : 'run');
const source = (card, answer) =>
  [card.code ?? '', card.check ?? ''].filter(Boolean).join('\n').split(BLANK).join(answer ?? BLANK);

// ---- structure ----
const seen = new Map();
const pyJobs = [];
const jsJobs = [];
const tsFiles = [];
for (const { rel, lang, name, level } of levels) {
  const bad = (id, message) => problems.push({ file: rel, id, message });
  if (!level || !Array.isArray(level.cards)) {
    bad('-', 'default export is not a level with cards');
    continue;
  }
  if (level.lang !== lang) bad('-', `lang is "${level.lang}" but the file is in ${lang}/`);
  if (level.order !== Number(name.slice(0, 2))) bad('-', `order ${level.order} does not match the file name`);
  if (!['starter', 'easy', 'moderate', 'helpers', 'advanced', 'multiline'].includes(level.stage)) bad('-', `unknown stage "${level.stage}"`);
  if (!level.title) bad('-', 'missing title');
  if (level.cards.length < 10) bad('-', `has ${level.cards.length} cards, needs at least 10`);
  if (level.cards.filter((c) => c.kind === 'recall').length > 2) bad('-', 'more than 2 recall cards');

  for (const card of level.cards) {
    const id = card.id ?? '(no id)';
    const mode = verifyMode(card);
    if (!card.id) bad(id, 'missing id');
    if (seen.has(card.id)) bad(id, `duplicate id (also in ${seen.get(card.id)})`);
    seen.set(card.id, rel);
    if (!['output', 'fill', 'recall'].includes(card.kind)) bad(id, `unknown kind "${card.kind}"`);
    if (!card.prompt) bad(id, 'missing prompt');
    if (!card.explain) bad(id, 'missing explain');
    if (!Array.isArray(card.accept) || card.accept.length === 0 || card.accept.some((a) => !a || /\n/.test(a))) {
      bad(id, 'accept must be a non-empty list of single-line answers');
      continue;
    }
    if (new Set(card.accept.map(normalize)).size !== card.accept.length) bad(id, 'accept has answers that are the same after normalising');
    if (card.accept.some((a) => a.length > 60)) bad(id, 'an accepted answer is longer than 60 characters');
    if (mode !== 'manual' && !card.code) bad(id, 'needs code unless verify is "manual"');
    const blanks = count(source(card), BLANK);
    if (card.kind === 'fill' && count(card.code ?? '', BLANK) !== 1) bad(id, `fill card needs exactly one ${BLANK} in code`);
    if (card.kind === 'fill' && mode === 'run' && card.expect === undefined) bad(id, 'fill card that runs needs expect');
    if (card.kind === 'output' && mode === 'compile' && blanks !== 1) bad(id, `compile-checked output card needs one ${BLANK} in check`);
    if (card.kind === 'output' && mode === 'run' && blanks !== 0) bad(id, `output card must not contain ${BLANK}`);
    if (mode === 'manual' || !card.code) continue;

    const answers = blanks > 0 ? card.accept : [null];
    answers.forEach((answer, i) => {
      const code = source(card, answer);
      const want = card.kind === 'fill' ? card.expect : card.accept[0];
      const job = { file: rel, id, answer, code, want };
      if (mode === 'run') (lang === 'python' ? pyJobs : jsJobs).push(job);
      if (lang === 'typescript' && !card.loose) tsFiles.push({ ...job, name: `${card.id}--${i}.ts` });
    });
  }
}

const label = (job) => (job.answer === null ? '' : ` with "${job.answer}"`);
function compare(job, got, error) {
  if (error) problems.push({ file: job.file, id: job.id, message: `error${label(job)}: ${error}` });
  else if (normalize(got) !== normalize(job.want ?? ''))
    problems.push({ file: job.file, id: job.id, message: `prints ${JSON.stringify(got.trim())}${label(job)}, card says ${JSON.stringify(job.want)}` });
}

// ---- python: one process runs every snippet ----
if (pyJobs.length) {
  const runner = `
import sys, json, io, contextlib, traceback
jobs = json.load(sys.stdin)
out = []
for job in jobs:
    buf = io.StringIO()
    err = None
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(job["code"], "<card>", "exec"), {"__name__": "__main__"})
    except BaseException as e:
        err = "".join(traceback.format_exception_only(type(e), e)).strip()
    out.append({"got": buf.getvalue(), "error": err})
json.dump(out, sys.__stdout__)
`;
  const res = spawnSync('python3', ['-c', runner], { input: JSON.stringify(pyJobs), encoding: 'utf8', timeout: 120_000, maxBuffer: 1 << 26 });
  if (res.status !== 0) {
    problems.push({ file: 'python', id: '-', message: `python3 failed: ${res.stderr || res.error}` });
  } else {
    JSON.parse(res.stdout).forEach((r, i) => compare(pyJobs[i], r.got, r.error));
  }
}

// ---- typescript / javascript: strip types, run in a fresh context ----
for (const job of jsJobs) {
  const lines = [];
  const log = (...args) => lines.push(util.format(...args));
  let error = null;
  try {
    const js = (await transform(job.code, { loader: 'ts', target: 'es2022' })).code;
    const context = vm.createContext({ console: { log, error: log, warn: log, info: log }, setTimeout, clearTimeout, queueMicrotask, structuredClone });
    await vm.runInContext(`(async () => {\n${js}\n})()`, context, { timeout: 2000 });
    if (/setTimeout/.test(job.code)) await new Promise((r) => setTimeout(r, 120));
  } catch (e) {
    error = String(e?.message ?? e).split('\n')[0];
  }
  compare(job, lines.join('\n'), error);
}

// ---- typescript: typecheck every card with its answer in place ----
if (tsFiles.length) {
  const dir = path.join(tmp, 'ts');
  fs.mkdirSync(dir);
  for (const f of tsFiles) fs.writeFileSync(path.join(dir, f.name), `export {};\n${TYPE_HELPERS}${f.code}\n`);
  fs.writeFileSync(
    path.join(dir, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { strict: true, noEmit: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', lib: ['ES2023', 'DOM'], types: [], skipLibCheck: true },
      include: ['*.ts'],
    }),
  );
  let output = '';
  try {
    execFileSync(path.join(root, 'node_modules', '.bin', 'tsc'), ['-p', dir, '--pretty', 'false'], { stdio: 'pipe', cwd: dir });
  } catch (e) {
    output = String(e.stdout) + String(e.stderr);
  }
  const reported = new Set();
  for (const line of output.split('\n')) {
    const m = line.match(/([^/\\\s(]+--\d+\.ts)\((\d+),\d+\): error (TS\d+: .*)$/);
    if (!m) continue;
    const f = tsFiles.find((x) => x.name === m[1]);
    if (!f || reported.has(f.name)) continue;
    reported.add(f.name);
    problems.push({ file: f.file, id: f.id, message: `type error${label(f)}: ${m[3]}` });
  }
  if (output.trim() && reported.size === 0) problems.push({ file: 'typescript', id: '-', message: `tsc failed: ${output.slice(0, 600)}` });
}

fs.rmSync(tmp, { recursive: true, force: true });

// ---- report ----
const cards = levels.reduce((n, l) => n + (l.level?.cards?.length ?? 0), 0);
for (const { rel } of levels) {
  const mine = problems.filter((p) => p.file === rel);
  console.log(`${mine.length ? 'FAIL' : 'ok  '} ${rel}`);
  for (const p of mine) console.log(`       ${p.id}: ${p.message}`);
}
for (const p of problems.filter((p) => !levels.some((l) => l.rel === p.file))) console.log(`FAIL ${p.file}: ${p.message}`);
console.log(`\n${levels.length} levels, ${cards} cards, ${problems.length} problems`);
process.exit(problems.length || levels.length === 0 ? 1 : 0);
