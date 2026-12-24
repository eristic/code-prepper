import HourRuler from '../components/HourRuler';
import { clearProgress, formatTime, loadBest, loadProgress, totalHints } from '../state/progress';
import type { Question } from '../types';

export default function Summary({ question }: { question: Question }) {
  const progress = loadProgress(question);
  const best = loadBest(question.id);
  const passed = progress.passed.filter(Boolean).length;
  const total = question.levels.length;
  const limit = question.minutes * 60_000;
  const over = progress.elapsedMs > limit;
  const hints = totalHints(progress);

  const restart = () => {
    clearProgress(question.id);
    window.location.hash = `#/q/${question.id}`;
  };

  const verdict =
    passed === total
      ? hints === 0 && !over
        ? 'All four levels, inside the hour, no hints.'
        : 'All four levels passed.'
      : passed === 0
        ? 'No levels passed this time.'
        : `${passed} of ${total} levels passed.`;

  const detail = [
    over ? `${formatTime(progress.elapsedMs)} on the clock, past the ${question.minutes} minute limit` : `${formatTime(progress.elapsedMs)} on the clock`,
    hints === 0 ? 'no hints opened' : `${hints} ${hints === 1 ? 'hint' : 'hints'} opened`,
  ].join(', ');

  // Time spent on a level is the gap since the previous level passed.
  let previous = 0;
  const rows = question.levels.map((level, i) => {
    const split = progress.splits[i];
    const spent = split != null ? split - previous : null;
    if (split != null) previous = split;
    return { level, i, split, spent };
  });

  return (
    <div className="summary">
      <a className="back-link" href="#/">
        All exercises
      </a>
      <p className="summary-title">{question.title}</p>
      <h1>{verdict}</h1>
      <p className="summary-lead">{detail}.</p>

      <HourRuler limitMs={limit} elapsedMs={progress.elapsedMs} splits={progress.splits} size="large" scale />

      <table className="level-table">
        <thead>
          <tr>
            <th scope="col">Level</th>
            <th scope="col">Passed at</th>
            <th scope="col">Time on level</th>
            <th scope="col">Hints opened</th>
            <th scope="col">Solution viewed</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ level, i, split, spent }) => (
            <tr key={i} className={progress.passed[i] ? 'row-pass' : ''}>
              <th scope="row">Level {i + 1}</th>
              <td>{split != null ? formatTime(split) : progress.passed[i] ? 'Passed' : 'Not passed'}</td>
              <td>{spent != null ? formatTime(spent) : ''}</td>
              <td>
                {progress.hints[i]} of {level.hints.length}
              </td>
              <td>{progress.solutionShown[i] ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {best && (
        <p className="summary-best">
          Best run so far: {best.levels} of {total} levels in {formatTime(best.elapsedMs)} with {best.hints}{' '}
          {best.hints === 1 ? 'hint' : 'hints'}.
        </p>
      )}

      <div className="summary-actions">
        <button className="btn btn-primary" onClick={restart}>
          Start again from scratch
        </button>
        <a className="btn" href={`#/q/${question.id}`}>
          Review my code
        </a>
      </div>
    </div>
  );
}
