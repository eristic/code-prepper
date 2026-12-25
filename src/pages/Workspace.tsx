import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react';
import HintsPanel from '../components/HintsPanel';
import HourRuler from '../components/HourRuler';
import Markdown from '../components/Markdown';
import Preview from '../components/Preview';
import TestResults from '../components/TestResults';
import { runPythonTests, warmUpPython } from '../runners/python/client';
import { runReactTests } from '../runners/react/client';
import { formatTime, loadProgress, recordBest, saveProgress, type Progress } from '../state/progress';
import type { Question, RunResult } from '../types';

const LANGUAGE: Record<string, string> = { py: 'python', jsx: 'javascript', js: 'javascript', css: 'css' };
const isDev = new URLSearchParams(window.location.search).has('dev');

const configureMonaco: BeforeMount = (monaco) => {
  // Let the JavaScript language service parse JSX; skip type-level complaints.
  const ts = (monaco.languages as any).typescript;
  ts?.javascriptDefaults?.setCompilerOptions({ jsx: ts.JsxEmit.React, allowNonTsExtensions: true, target: ts.ScriptTarget.ESNext });
  ts?.javascriptDefaults?.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
  // A navy editor well that sits inside the light frame.
  monaco.editor.defineTheme('code-feeder', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '7C8AB5', fontStyle: 'italic' },
      { token: 'keyword', foreground: '9DB0FF' },
      { token: 'string', foreground: '8FD9B6' },
      { token: 'number', foreground: 'F2C879' },
    ],
    colors: {
      'editor.background': '#0F1A36',
      'editor.foreground': '#E6EAF7',
      'editor.lineHighlightBackground': '#172449',
      'editorLineNumber.foreground': '#4C5B88',
      'editorLineNumber.activeForeground': '#C3CCEA',
      'editor.selectionBackground': '#2F45A8',
      'editorCursor.foreground': '#FFFFFF',
      'editorIndentGuide.background1': '#1D2B55',
      'editorWidget.background': '#16224A',
      'scrollbarSlider.background': '#2A3A6E80',
    },
  });
};

export default function Workspace({ question }: { question: Question }) {
  const total = question.levels.length;
  const limitMs = question.minutes * 60_000;

  const [progress, setProgress] = useState<Progress>(() => loadProgress(question));
  const [viewLevel, setViewLevel] = useState(() => Math.min(loadProgress(question).unlocked, total));
  const [leftTab, setLeftTab] = useState<'task' | 'hints'>('task');
  const [activeFile, setActiveFile] = useState(question.files[0]);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('');
  const [banner, setBanner] = useState('');

  const update = useCallback((patch: (p: Progress) => Progress) => setProgress(patch), []);

  useEffect(() => saveProgress(question.id, progress), [question.id, progress]);

  useEffect(() => {
    if (question.language === 'python') warmUpPython();
  }, [question.language]);

  // The clock only advances while this page is open and not paused.
  const ticking = progress.started && !progress.paused && !progress.finished;
  useEffect(() => {
    if (!ticking) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const delta = now - last;
      last = now;
      update((p) => ({ ...p, elapsedMs: p.elapsedMs + delta }));
    }, 1000);
    return () => clearInterval(timer);
  }, [ticking, update]);

  const allPassed = progress.passed.every(Boolean);
  const remaining = limitMs - progress.elapsedMs;

  const run = useCallback(async () => {
    if (running || !progress.started) return;
    setRunning(true);
    setBanner('');
    const upTo = progress.unlocked;
    const tests = question.levels.slice(0, upTo).map((level, i) => ({ level: i + 1, src: level.tests }));
    const runner = question.language === 'python' ? runPythonTests : runReactTests;
    const outcome = await runner(progress.files, tests, setStatus);
    setResult(outcome);
    setRunning(false);

    const levelPasses = (n: number) => {
      const mine = outcome.results.filter((r) => r.level === n);
      return !outcome.fatal && mine.length > 0 && mine.every((r) => r.status === 'pass');
    };
    const passed = progress.passed.map((was, i) => (i < upTo ? levelPasses(i + 1) : was));
    const clear = passed.slice(0, upTo).every(Boolean);
    const unlocked = clear && upTo < total ? upTo + 1 : upTo;
    update((p) => ({
      ...p,
      passed,
      unlocked,
      splits: p.splits.map((at, i) => (at == null && passed[i] ? p.elapsedMs : at)),
    }));
    if (clear && upTo < total) {
      setViewLevel(upTo + 1);
      setLeftTab('task');
      setBanner(`Level ${upTo} passed. Level ${upTo + 1} is unlocked.`);
    } else if (clear) {
      setBanner('All levels passed. Press Finish to see your summary.');
    }
  }, [running, progress, question, total, update]);

  const runRef = useRef(run);
  runRef.current = run;

  const onEditorMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
  };

  const finish = () => {
    const done = { ...progress, finished: true, paused: false };
    saveProgress(question.id, done);
    if (!progress.finished) recordBest(question.id, done);
    window.location.hash = `#/q/${question.id}/summary`;
  };

  const resetCode = () => {
    if (!window.confirm('Replace your code with the starter files? Your current code will be lost.')) return;
    update((p) => ({ ...p, files: { ...question.starter } }));
  };

  const level = question.levels[viewLevel - 1];
  const hintsOpened = progress.hints[viewLevel - 1] + (progress.solutionShown[viewLevel - 1] ? 1 : 0);
  const extension = activeFile.split('.').pop() ?? '';
  const editorFiles = useMemo(() => progress.files, [progress.files]);

  return (
    <div className="workspace">
      <header className="ws-head">
        <a className="back-link" href="#/">
          Exercises
        </a>
        <div className="ws-title">
          <h1>{question.title}</h1>
          <span>{question.language === 'python' ? 'Python' : 'React'}</span>
        </div>

        <HourRuler limitMs={limitMs} elapsedMs={progress.elapsedMs} splits={progress.splits} size="medium" />

        <div className="ws-clock">
          <span
            className={`clock${remaining < 0 ? ' over' : remaining < 5 * 60_000 ? ' low' : ''}`}
            role="timer"
            aria-label={remaining < 0 ? 'Time over the limit' : 'Time remaining'}
          >
            {remaining < 0 ? `+${formatTime(-remaining)}` : formatTime(remaining)}
          </span>
          {progress.finished ? (
            <span className="badge">Finished</span>
          ) : (
            <button className="btn" onClick={() => update((p) => ({ ...p, paused: !p.paused }))} disabled={!progress.started}>
              {progress.paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button className={`btn${allPassed ? ' btn-primary' : ''}`} onClick={finish} disabled={!progress.started}>
            {progress.finished ? 'View summary' : 'Finish'}
          </button>
        </div>
      </header>

      <div className={`ws-body ws-${question.language}`}>
        <aside className="pane pane-left">
          <nav className="levels" aria-label="Levels">
            {question.levels.map((_, i) => {
              const n = i + 1;
              const locked = n > progress.unlocked;
              const state = progress.passed[i] ? 'passed' : locked ? 'locked' : 'open';
              return (
                <button
                  key={n}
                  className={`level level-${state}${viewLevel === n ? ' active' : ''}`}
                  disabled={locked}
                  aria-current={viewLevel === n ? 'step' : undefined}
                  title={locked ? `Pass level ${n - 1} to unlock` : undefined}
                  onClick={() => setViewLevel(n)}
                >
                  <b>{n}</b>
                  <span>{state === 'passed' ? 'Passed' : state === 'locked' ? 'Locked' : 'Level'}</span>
                </button>
              );
            })}
          </nav>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={leftTab === 'task'} className={leftTab === 'task' ? 'active' : ''} onClick={() => setLeftTab('task')}>
              Task
            </button>
            <button role="tab" aria-selected={leftTab === 'hints'} className={leftTab === 'hints' ? 'active' : ''} onClick={() => setLeftTab('hints')}>
              Hints{hintsOpened > 0 ? ` (${hintsOpened} open)` : ''}
            </button>
          </div>
          <div className="pane-scroll">
            {leftTab === 'task' ? (
              <Markdown source={level.spec} />
            ) : (
              <HintsPanel
                level={level}
                levelNumber={viewLevel}
                revealed={progress.hints[viewLevel - 1]}
                solutionShown={progress.solutionShown[viewLevel - 1]}
                onReveal={() => update((p) => ({ ...p, hints: p.hints.map((h, i) => (i === viewLevel - 1 ? h + 1 : h)) }))}
                onShowSolution={() =>
                  update((p) => ({ ...p, solutionShown: p.solutionShown.map((s, i) => (i === viewLevel - 1 ? true : s)) }))
                }
              />
            )}
          </div>
        </aside>

        <section className="pane pane-editor">
          <div className="editor-bar">
            <div className="tabs">
              {question.files.map((file) => (
                <button key={file} className={file === activeFile ? 'active' : ''} onClick={() => setActiveFile(file)}>
                  {file}
                </button>
              ))}
            </div>
            <div className="editor-actions">
              {isDev && (
                <button className="btn btn-ghost" onClick={() => update((p) => ({ ...p, files: { ...question.solution } }))}>
                  Load solution (dev)
                </button>
              )}
              <button className="btn btn-ghost" onClick={resetCode}>
                Reset code
              </button>
              <button className="btn btn-primary" onClick={run} disabled={running} title="Ctrl/Cmd + Enter">
                {running ? 'Running…' : 'Run tests'}
              </button>
            </div>
          </div>
          <div className="editor-host">
            <Editor
              theme="code-feeder"
              path={`${question.id}/${activeFile}`}
              language={LANGUAGE[extension] ?? 'plaintext'}
              value={editorFiles[activeFile] ?? ''}
              beforeMount={configureMonaco}
              onMount={onEditorMount}
              onChange={(value) => update((p) => ({ ...p, files: { ...p.files, [activeFile]: value ?? '' } }))}
              options={{
                fontSize: 13,
                fontFamily: "'Red Hat Mono', ui-monospace, Menlo, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                tabSize: extension === 'py' ? 4 : 2,
                automaticLayout: true,
                padding: { top: 10 },
              }}
            />
          </div>
        </section>

        <aside className="pane pane-right">
          {question.language === 'react' && (
            <div className="preview">
              <div className="pane-title">Preview</div>
              <Preview files={progress.files} />
            </div>
          )}
          <div className="tests">
            <div className="pane-title">Tests</div>
            {banner && (
              <div className="banner" role="status">
                {banner}
              </div>
            )}
            <div className="pane-scroll">
              <TestResults result={result} running={running} status={status} />
            </div>
          </div>
        </aside>

        {!progress.started && (
          <div className="overlay">
            <div className="overlay-card">
              <h2>{question.title}</h2>
              <p>{question.summary}</p>
              <ul>
                <li>
                  {question.minutes} minutes on the clock, {total} levels.
                </li>
                <li>Pass every test in a level to unlock the next one.</li>
                <li>Three hints and a worked solution are available at each level.</li>
              </ul>
              <button className="btn btn-primary btn-large" onClick={() => update((p) => ({ ...p, started: true }))}>
                Start the clock
              </button>
            </div>
          </div>
        )}
        {progress.started && progress.paused && !progress.finished && (
          <div className="overlay">
            <div className="overlay-card">
              <h2>Paused</h2>
              <p>The clock is stopped at {formatTime(Math.abs(remaining))}{remaining < 0 ? ' over' : ' remaining'}.</p>
              <button className="btn btn-primary btn-large" onClick={() => update((p) => ({ ...p, paused: false }))}>
                Resume
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
