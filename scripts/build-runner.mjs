// Bundles the React test/preview harness into one self-contained script.
// The app fetches it as text and evaluates it inside a sandboxed iframe.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

await build({
  entryPoints: [path.join(root, 'src/runners/react/harness.ts')],
  outfile: path.join(root, 'public/react-runner.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  define: { 'process.env.NODE_ENV': '"development"', 'process.env.DEBUG_PRINT_LIMIT': 'undefined' },
  logLevel: 'warning',
});
console.log('Built public/react-runner.js');
