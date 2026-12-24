// Runs inside a sandboxed iframe (no access to the app's page or storage).
// Compiles the candidate's JSX with Babel, then either mounts it as a live
// preview or runs the hidden tests against the real DOM.
import React from 'react';
import ReactDOM from 'react-dom';
import ReactDOMClient from 'react-dom/client';
import JsxRuntime from 'react/jsx-runtime';
import * as Babel from '@babel/standalone';
import { render as rtlRender, cleanup, screen, within, waitFor, fireEvent, configure } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type Files = Record<string, string>;
const post = (message: unknown) => parent.postMessage(message, '*');

// ---- console forwarding ----------------------------------------------------

function format(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value instanceof Error) return value.message;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
let logs: string[] = [];
for (const level of ['log', 'info', 'warn', 'error'] as const) {
  const original = console[level].bind(console);
  console[level] = (...args: unknown[]) => {
    original(...args);
    const text = args.map(format).join(' ');
    // React's own development chatter is noise for the candidate.
    if (/not wrapped in act|Download the React DevTools|not configured to support act/.test(text)) return;
    logs.push(level === 'log' || level === 'info' ? text : `[${level}] ${text}`);
  };
}

// ---- private localStorage ---------------------------------------------------
// A sandboxed frame is not allowed to touch real storage, so give the
// candidate's code an in-memory one with the same interface.

class MemoryStorage {
  private data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  key(i: number) {
    return [...this.data.keys()][i] ?? null;
  }
  getItem(key: string) {
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: unknown) {
    this.data.set(String(key), String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  clear() {
    this.data.clear();
  }
}
const storage = new MemoryStorage();
try {
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
} catch {
  /* user code still gets `localStorage` as a function argument below */
}

// ---- loop guard --------------------------------------------------------------
// The timer below cannot fire while a synchronous loop is spinning, so a stale
// timestamp means some loop has been running for seconds.

const LOOP_MESSAGE = 'Possible infinite loop: a loop in your code ran for more than 2 seconds without finishing.';
let tickStart = performance.now();
setInterval(() => (tickStart = performance.now()), 250);
let guardCalls = 0;
/** Once a runaway loop is caught, every later loop fails at once so the run can end quickly. */
let loopTripped = false;
function guard() {
  if (loopTripped) throw new Error(LOOP_MESSAGE);
  // Background tabs throttle timers, which would make the timestamp stale for
  // innocent reasons, so only judge while the page is visible.
  if ((++guardCalls & 1023) === 0 && !document.hidden && performance.now() - tickStart > 2000) {
    loopTripped = true;
    throw new Error(LOOP_MESSAGE);
  }
}

function loopGuardPlugin({ types: t }: any) {
  const call = () => t.expressionStatement(t.callExpression(t.identifier('__guard'), []));
  return {
    visitor: {
      'WhileStatement|DoWhileStatement|ForStatement'(path: any) {
        const body = path.get('body');
        if (body.isBlockStatement()) body.unshiftContainer('body', call());
        else body.replaceWith(t.blockStatement([call(), body.node]));
      },
    },
  };
}

// ---- compile + module loading ----------------------------------------------

function compile(files: Files): Files {
  const out: Files = {};
  for (const [name, src] of Object.entries(files)) {
    if (!/\.(jsx?|mjs)$/.test(name)) continue;
    out[name] = Babel.transform(src, {
      filename: name,
      presets: [['react', { runtime: 'automatic' }]],
      plugins: ['transform-modules-commonjs', loopGuardPlugin],
    }).code;
  }
  return out;
}

const builtins: Record<string, unknown> = {
  react: React,
  'react-dom': ReactDOM,
  'react-dom/client': ReactDOMClient,
  'react/jsx-runtime': JsxRuntime,
};

/** Evaluates the compiled modules from scratch and returns App.jsx's exports. */
function load(compiled: Files, files: Files): any {
  const cache: Record<string, { exports: any }> = {};
  const require = (request: string): unknown => {
    if (request in builtins) return builtins[request];
    const base = request.replace(/^\.\//, '');
    const name = [base, `${base}.jsx`, `${base}.js`].find((n) => n in files);
    if (!name) {
      throw new Error(`Cannot import "${request}". Only react and the files in this project are available.`);
    }
    if (!(name in compiled)) return {}; // stylesheets and other assets
    if (cache[name]) return cache[name].exports;
    const module = { exports: {} };
    cache[name] = module;
    new Function('require', 'module', 'exports', 'localStorage', '__guard', compiled[name])(
      require,
      module,
      module.exports,
      storage,
      guard,
    );
    return module.exports;
  };
  const entry = require('./App') as any;
  if (typeof entry?.default !== 'function') {
    throw new Error('App.jsx must default-export your component: `export default function App() { ... }`');
  }
  return entry;
}

function setCss(files: Files) {
  let style = document.getElementById('user-css');
  if (!style) {
    style = document.createElement('style');
    style.id = 'user-css';
    document.head.appendChild(style);
  }
  style.textContent = Object.entries(files)
    .filter(([name]) => name.endsWith('.css'))
    .map(([, src]) => src)
    .join('\n');
}

// ---- preview ---------------------------------------------------------------

class Boundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? errorBox(this.state.error.message) : this.props.children;
  }
}

function errorBox(message: string) {
  return React.createElement(
    'pre',
    {
      style: {
        margin: 12, padding: 12, whiteSpace: 'pre-wrap', font: '12px/1.5 ui-monospace, Menlo, monospace',
        color: '#8c2a17', background: '#fde8e4', border: '1px solid #e9a79b', borderRadius: 6,
      },
    },
    message,
  );
}

let previewRoot: ReactDOMClient.Root | null = null;

function preview(files: Files) {
  let host = document.getElementById('root');
  if (!host) {
    host = document.createElement('div');
    host.id = 'root';
    document.body.appendChild(host);
  }
  previewRoot?.unmount();
  previewRoot = ReactDOMClient.createRoot(host);
  loopTripped = false;
  tickStart = performance.now();
  try {
    const App = load(compile(files), files).default;
    setCss(files);
    previewRoot.render(React.createElement(Boundary, null, React.createElement(App)));
  } catch (err) {
    previewRoot.render(errorBox((err as Error).message));
  }
}

// ---- tests -----------------------------------------------------------------

configure({
  // The default error appends a dump of the whole page, which buries the point.
  getElementError: (message: string | null) => {
    const error = new Error((message ?? '').split('\n\n')[0].split('. This could be because')[0]);
    error.name = 'TestingLibraryElementError';
    return error;
  },
});

const show = (value: unknown): string => {
  if (value instanceof Element) return `<${value.tagName.toLowerCase()}>`;
  if (typeof value === 'string') return JSON.stringify(value);
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};
const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

type Matcher = (actual: any, ...args: any[]) => [pass: boolean, expectation: string];
const matchers: Record<string, Matcher> = {
  toBe: (a, e) => [Object.is(a, e), `be ${show(e)}`],
  toEqual: (a, e) => [JSON.stringify(a) === JSON.stringify(e), `equal ${show(e)}`],
  toBeTruthy: (a) => [!!a, 'be truthy'],
  toBeFalsy: (a) => [!a, 'be falsy'],
  toBeNull: (a) => [a === null, 'be null (not on the page)'],
  toContain: (a, e) => [a != null && a.includes(e), `contain ${show(e)}`],
  toHaveLength: (a, e) => [a?.length === e, `have length ${e} (got ${a?.length})`],
  toBeInTheDocument: (a) => [a instanceof Node && document.contains(a), 'be on the page'],
  toHaveTextContent: (a, e) => [
    a instanceof Element && (e instanceof RegExp ? e.test(text(a)) : text(a).includes(e)),
    `have text ${show(e)} (got ${a instanceof Element ? show(text(a)) : 'no element'})`,
  ],
  toHaveValue: (a, e) => [a?.value === e, `have value ${show(e)} (got ${show(a?.value)})`],
  toBeDisabled: (a) => [a?.disabled === true, 'be disabled'],
  toBeEnabled: (a) => [a?.disabled === false, 'be enabled'],
};

function expect(actual: unknown, hint?: string) {
  const build = (negate: boolean) => {
    const api: Record<string, (...args: unknown[]) => void> = {};
    for (const [name, matcher] of Object.entries(matchers)) {
      api[name] = (...args) => {
        const [pass, expectation] = matcher(actual, ...args);
        if (pass !== negate) return;
        const detail = `expected ${show(actual)} ${negate ? 'not ' : ''}to ${expectation}`;
        throw new Error(hint ? `${hint}: ${detail}` : detail);
      };
    }
    return api;
  };
  return Object.assign(build(false), { not: build(true) });
}

// Browsers refuse to move real keyboard focus into a frame the person has not
// clicked in, and into any page that is in the background. Tests must not
// depend on that, so the test frame tracks focus itself and fires the same
// events a real focus change would.
let virtualFocus = false;
function installVirtualFocus() {
  if (virtualFocus) return;
  virtualFocus = true;
  let active: HTMLElement | null = null;
  const fire = (el: HTMLElement, type: string, bubbles: boolean, related: HTMLElement | null) =>
    el.dispatchEvent(new FocusEvent(type, { bubbles, composed: true, relatedTarget: related }));
  HTMLElement.prototype.focus = function (this: HTMLElement) {
    if (active === this || !this.isConnected || (this as any).disabled) return;
    const previous = active?.isConnected ? active : null;
    active = null;
    if (previous) {
      fire(previous, 'blur', false, this);
      fire(previous, 'focusout', true, this);
    }
    active = this;
    fire(this, 'focus', false, previous);
    fire(this, 'focusin', true, previous);
  };
  HTMLElement.prototype.blur = function (this: HTMLElement) {
    if (active !== this) return;
    active = null;
    fire(this, 'blur', false, null);
    fire(this, 'focusout', true, null);
  };
  Object.defineProperty(Document.prototype, 'activeElement', {
    configurable: true,
    get(this: Document) {
      return active?.isConnected ? active : this.body;
    },
  });
}

interface TestCase {
  name: string;
  fn: () => unknown;
}
interface Outcome {
  level: number;
  name: string;
  status: 'pass' | 'fail' | 'error';
  message?: string;
}

async function runTests(files: Files, tests: { level: number; src: string }[]) {
  installVirtualFocus();
  loopTripped = false;
  tickStart = performance.now();
  logs = [];
  const results: Outcome[] = [];
  let compiled: Files;
  try {
    compiled = compile(files);
  } catch (err) {
    return { results, output: '', fatal: (err as Error).message };
  }
  setCss(files);

  const newUser = () => userEvent.setup({ delay: null });
  let user = newUser();
  const userProxy = new Proxy({}, { get: (_, key) => (user as any)[key] });
  const render = () => rtlRender(React.createElement(load(compiled, files).default));

  let crash: string | null = null;
  const onError = (event: ErrorEvent) => {
    crash ??= event.error?.message ?? event.message;
    event.preventDefault();
  };
  window.addEventListener('error', onError);

  for (const { level, src } of tests) {
    const cases: TestCase[] = [];
    const register = (name: string, fn: () => unknown) => cases.push({ name, fn });
    new Function('test', 'expect', 'render', 'screen', 'within', 'user', 'waitFor', 'fireEvent', 'localStorage', src)(
      register, expect, render, screen, within, userProxy, waitFor, fireEvent, storage,
    );
    for (const { name, fn } of cases) {
      storage.clear();
      user = newUser();
      crash = null;
      try {
        await Promise.race([
          Promise.resolve().then(fn),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out after 5 seconds.')), 5000)),
        ]);
        results.push({ level, name, status: 'pass' });
      } catch (err) {
        const message = (err as Error)?.message ?? String(err);
        results.push({
          level,
          name,
          status: 'fail',
          message: crash && crash !== message ? `Your component threw: ${crash}` : message,
        });
      }
      try {
        cleanup();
      } catch {
        /* a crashed tree may fail to unmount cleanly */
      }
      document.body.innerHTML = '';
      if (loopTripped) {
        window.removeEventListener('error', onError);
        return { results: [], output: logs.join('\n'), fatal: LOOP_MESSAGE };
      }
    }
  }
  window.removeEventListener('error', onError);
  return { results, output: logs.join('\n') };
}

// A form that is submitted without preventDefault() would navigate this frame
// away and take the harness with it. This runs after the component's handlers.
window.addEventListener('submit', (event) => event.preventDefault());

// ---- message loop ----------------------------------------------------------

window.addEventListener('message', async (event) => {
  const message = event.data;
  if (message?.type === 'preview') {
    preview(message.files);
  } else if (message?.type === 'test') {
    post({ type: 'test-result', id: message.id, ...(await runTests(message.files, message.tests)) });
  }
});
post({ type: 'ready' });
