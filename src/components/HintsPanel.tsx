import type { Level } from '../types';
import Markdown from './Markdown';

interface Props {
  level: Level;
  levelNumber: number;
  revealed: number;
  solutionShown: boolean;
  onReveal: () => void;
  onShowSolution: () => void;
}

const KINDS = ['a nudge', 'the approach', 'almost the code'];

export default function HintsPanel({ level, levelNumber, revealed, solutionShown, onReveal, onShowSolution }: Props) {
  const total = level.hints.length;
  const allRevealed = revealed >= total;

  return (
    <div className="hints">
      <p className="hints-intro">
        Level {levelNumber} has {total} hints, each more specific than the last. Open as many as you need; your
        summary shows the count.
      </p>

      <ol className="hint-list">
        {level.hints.slice(0, revealed).map((hint, i) => (
          <li key={i} className="hint">
            <div className="hint-label">
              Hint {i + 1}: {KINDS[i] ?? 'more detail'}
            </div>
            <Markdown source={hint} />
          </li>
        ))}
      </ol>

      {!allRevealed && (
        <button className="btn" onClick={onReveal}>
          {revealed === 0 ? 'Show the first hint' : `Show hint ${revealed + 1} of ${total}`}
        </button>
      )}

      {allRevealed && !solutionShown && (
        <div className="solution-gate">
          <p>Still stuck? Read a worked solution for this level.</p>
          <button className="btn" onClick={onShowSolution}>
            Show the solution for level {levelNumber}
          </button>
        </div>
      )}

      {solutionShown && (
        <div className="hint solution">
          <div className="hint-label">Solution for level {levelNumber}</div>
          <Markdown source={level.solution} />
        </div>
      )}
    </div>
  );
}
