import type { RunResult } from '../types';

interface Props {
  result: RunResult | null;
  running: boolean;
  status: string;
}

export default function TestResults({ result, running, status }: Props) {
  if (running) return <div className="results-empty">{status || 'Running…'}</div>;
  if (!result) {
    return (
      <div className="results-empty">
        Nothing run yet. Run the tests to check your work; every level you have unlocked is checked together.
      </div>
    );
  }

  const levels = [...new Set(result.results.map((r) => r.level))].sort((a, b) => a - b);

  return (
    <div className="results">
      {result.fatal && (
        <div className="fatal">
          <div className="fatal-title">Your code could not be run</div>
          <pre>{result.fatal}</pre>
        </div>
      )}

      {levels.map((level) => {
        const tests = result.results.filter((r) => r.level === level);
        const passed = tests.filter((t) => t.status === 'pass').length;
        return (
          <section key={level} className="result-group">
            <h3>
              Level {level}
              <span className={passed === tests.length ? 'tally tally-pass' : 'tally'}>
                {passed} of {tests.length} pass
              </span>
            </h3>
            <ul>
              {tests.map((t, i) => (
                <li key={i} className={`test test-${t.status}`}>
                  <span className="test-mark" aria-hidden="true">
                    {t.status === 'pass' ? '✓' : '✕'}
                  </span>
                  <div>
                    <div className="test-name">
                      <span className="sr-only">{t.status === 'pass' ? 'Passed: ' : 'Failed: '}</span>
                      {t.name}
                    </div>
                    {t.message && <pre className="test-message">{t.message}</pre>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {result.output.trim() && (
        <section className="result-group">
          <h3>Console output</h3>
          <pre className="console">{result.output}</pre>
        </section>
      )}
    </div>
  );
}
