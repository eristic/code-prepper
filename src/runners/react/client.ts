import type { RunResult, TestInput } from '../../types';

const TIMEOUT_MS = 60_000;

// The harness is a single script (built by scripts/build-runner.mjs). It is
// handed to the frame as text and evaluated there, so the frame can stay fully
// sandboxed: scripts only, no access to this page, its storage or its origin.
let bundle: Promise<string> | null = null;
function loadBundle(): Promise<string> {
  bundle ??= fetch(`${import.meta.env.BASE_URL}react-runner.js`).then((res) => {
    if (!res.ok) throw new Error('react-runner.js is missing. Run `npm run dev` or `npm run build` to create it.');
    return res.text();
  });
  bundle.catch(() => (bundle = null));
  return bundle;
}

const BOOTSTRAP = `<!doctype html><html><head><meta charset="utf-8"></head><body><script>
addEventListener('message', function boot(e) {
  if (e.data && e.data.type === 'boot') { removeEventListener('message', boot); (0, eval)(e.data.code); }
});
parent.postMessage({ type: 'booting' }, '*');
</scr` + `ipt></body></html>`;

export interface RunnerFrame {
  ready: Promise<void>;
  send(message: unknown): void;
  onMessage(handler: (data: any) => void): () => void;
  destroy(): void;
}

export function createRunnerFrame(container: HTMLElement, visible: boolean): RunnerFrame {
  const iframe = document.createElement('iframe');
  // allow-forms lets <form onSubmit> fire; the harness stops the frame from navigating.
  iframe.setAttribute('sandbox', 'allow-scripts allow-forms');
  iframe.title = visible ? 'Preview' : 'Test runner';
  iframe.tabIndex = -1;
  if (!visible) {
    // Invisible, but kept inside the viewport at a real size: browsers slow
    // down frames that are scrolled off screen.
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText =
      'position:fixed;left:0;top:0;width:1024px;height:768px;border:0;opacity:0;pointer-events:none;z-index:-1;';
  }
  const handlers = new Set<(data: any) => void>();

  let markReady!: () => void;
  let failReady!: (err: Error) => void;
  const ready = new Promise<void>((resolve, reject) => {
    markReady = resolve;
    failReady = reject;
  });
  ready.catch(() => {});

  const listener = (event: MessageEvent) => {
    if (event.source !== iframe.contentWindow) return;
    const data = event.data;
    if (data?.type === 'booting') {
      loadBundle().then((code) => iframe.contentWindow?.postMessage({ type: 'boot', code }, '*'), failReady);
    } else if (data?.type === 'ready') {
      markReady();
    } else {
      handlers.forEach((h) => h(data));
    }
  };
  window.addEventListener('message', listener);
  iframe.srcdoc = BOOTSTRAP;
  container.appendChild(iframe);

  return {
    ready,
    send: (message) => iframe.contentWindow?.postMessage(message, '*'),
    onMessage(handler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
    destroy() {
      window.removeEventListener('message', listener);
      iframe.remove();
    },
  };
}

let testFrame: RunnerFrame | null = null;
let nextId = 1;

export async function runReactTests(
  files: Record<string, string>,
  tests: TestInput[],
  onStatus: (status: string) => void,
): Promise<RunResult> {
  // Tests focus and type into elements in their frame; put focus back afterwards.
  const focused = document.activeElement as HTMLElement | null;
  try {
    onStatus('Starting test runner…');
    testFrame ??= createRunnerFrame(document.body, false);
    const frame = testFrame;
    await frame.ready;
    onStatus('Running tests…');
    const id = nextId++;
    return await new Promise<RunResult>((resolve) => {
      const timer = setTimeout(() => {
        off();
        frame.destroy();
        testFrame = null;
        resolve({ results: [], output: '', fatal: `Timed out after ${TIMEOUT_MS / 1000} seconds. Your code may have an infinite loop.` });
      }, TIMEOUT_MS);
      const off = frame.onMessage((data) => {
        if (data?.type !== 'test-result' || data.id !== id) return;
        clearTimeout(timer);
        off();
        resolve({ results: data.results, output: data.output ?? '', fatal: data.fatal });
      });
      frame.send({ type: 'test', id, files, tests });
    });
  } catch (err) {
    testFrame?.destroy();
    testFrame = null;
    return { results: [], output: '', fatal: (err as Error).message };
  } finally {
    if (focused && document.activeElement !== focused) focused.focus?.();
  }
}
