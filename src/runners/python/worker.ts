/// <reference lib="webworker" />
// Loads Pyodide (CPython compiled to WebAssembly) once, then runs test jobs.
import harness from './harness.py?raw';

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.28.0/full/';

interface Pyodide {
  runPython(code: string): unknown;
  globals: { get(name: string): (arg: string) => string };
}

const ready: Promise<Pyodide> = (async () => {
  const mod = await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`);
  const pyodide: Pyodide = await mod.loadPyodide({ indexURL: PYODIDE_URL });
  pyodide.runPython(harness);
  return pyodide;
})();

ready.then(
  () => self.postMessage({ type: 'ready' }),
  (err) => self.postMessage({ type: 'load-error', message: String(err?.message ?? err) }),
);

self.onmessage = async (event: MessageEvent) => {
  const { id, files, tests } = event.data;
  try {
    const pyodide = await ready;
    const json = pyodide.globals.get('run')(JSON.stringify({ files, tests }));
    self.postMessage({ type: 'result', id, ...JSON.parse(json) });
  } catch (err) {
    self.postMessage({ type: 'result', id, results: [], output: '', fatal: String((err as Error)?.message ?? err) });
  }
};
