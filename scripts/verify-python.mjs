// Runs every Python question's reference solution (must pass) and starter
// (must fail) against its hidden tests, using the local python3.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'questions');
let ok = true;

function run(qdir, variant) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'code-feeder-'));
  for (const f of fs.readdirSync(path.join(qdir, variant))) fs.copyFileSync(path.join(qdir, variant, f), path.join(tmp, f));
  for (const f of fs.readdirSync(path.join(qdir, 'tests'))) fs.copyFileSync(path.join(qdir, 'tests', f), path.join(tmp, 'test_' + f));
  try {
    const out = execFileSync('python3', ['-m', 'unittest', 'discover', '-s', tmp, '-p', 'test_*.py'], { stdio: 'pipe', cwd: tmp });
    return { pass: true, out: String(out) };
  } catch (e) {
    return { pass: false, out: String(e.stderr) };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

for (const id of fs.readdirSync(root)) {
  const qdir = path.join(root, id);
  if (!fs.existsSync(path.join(qdir, 'solution'))) continue;
  if (!fs.readdirSync(path.join(qdir, 'solution')).some((f) => f.endsWith('.py'))) continue;
  const sol = run(qdir, 'solution');
  const starter = run(qdir, 'starter');
  console.log(`${id}: solution ${sol.pass ? 'PASSES' : 'FAILS'}, starter ${starter.pass ? 'PASSES (bad)' : 'fails (good)'}`);
  if (!sol.pass) console.log(sol.out);
  if (!sol.pass || starter.pass) ok = false;
}
process.exit(ok ? 0 : 1);
