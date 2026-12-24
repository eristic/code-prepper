import type { RunResult, TestInput } from '../../types';

const TIMEOUT_MS = 10_000;

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let nextId = 1;

function start(): Promise<void> {
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  const w = worker;
  ready = new Promise<void>((resolve, reject) => {
    const onMessage = (event: MessageEvent) => {
      if (event.data.type === 'ready') {
        w.removeEventListener('message', onMessage);
        resolve();
      } else if (event.data.type === 'load-error') {
        w.removeEventListener('message', onMessage);
        reject(new Error(event.data.message));
      }
    };
    w.addEventListener('message', onMessage);
    w.addEventListener('error', (e) => reject(new Error(e.message || 'The Python worker failed to start.')));
  });
  return ready;
}

function stop() {
  worker?.terminate();
  worker = null;
  ready = null;
}

/** Start downloading Python in the background so the first run is quick. */
export function warmUpPython() {
  if (!ready) start().catch(() => stop());
}

export async function runPythonTests(
  files: Record<string, string>,
  tests: TestInput[],
  onStatus: (status: string) => void,
): Promise<RunResult> {
  try {
    if (!ready) start();
    onStatus('Loading Python…');
    await ready;
  } catch (err) {
    stop();
    return {
      results: [],
      output: '',
      fatal: `Could not load the Python runtime (${(err as Error).message}). It is downloaded from cdn.jsdelivr.net the first time, so check your connection and try again.`,
    };
  }

  onStatus('Running tests…');
  const w = worker!;
  const id = nextId++;
  return new Promise<RunResult>((resolve) => {
    const timer = setTimeout(() => {
      w.removeEventListener('message', onMessage);
      stop(); // the only way to interrupt a busy interpreter
      warmUpPython();
      resolve({
        results: [],
        output: '',
        fatal: `Timed out after ${TIMEOUT_MS / 1000} seconds. Your code probably has an infinite loop.`,
      });
    }, TIMEOUT_MS);
    const onMessage = (event: MessageEvent) => {
      if (event.data.type !== 'result' || event.data.id !== id) return;
      clearTimeout(timer);
      w.removeEventListener('message', onMessage);
      const { results, output, fatal } = event.data;
      resolve({ results, output, fatal: fatal ?? undefined });
    };
    w.addEventListener('message', onMessage);
    w.postMessage({ id, files, tests });
  });
}
