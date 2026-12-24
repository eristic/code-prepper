import { useMemo, useState } from 'react';
import CardPanel, { CardFace } from '../flashcards/CardPanel';
import RoadScene from '../flashcards/RoadScene';
import { drawCards } from '../flashcards/draw';
import { isCorrect } from '../flashcards/grade';
import { levelsFor } from '../flashcards';
import { CARDS_PER_LEVEL, LANG_NAMES, STAGE_NAMES, type Card, type FlashLang } from '../flashcards/types';
import { clearFlash, loadFlash, saveFlash, type FlashProgress } from '../state/flash';

type Phase = 'road' | 'card' | 'missed' | 'passed';

export default function FlashGame({ lang }: { lang: FlashLang }) {
  const levels = useMemo(() => levelsFor(lang), [lang]);
  const stages = useMemo(() => levels.map((l) => l.stage), [levels]);
  const total = levels.length;

  const [progress, setProgress] = useState<FlashProgress>(() => {
    const saved = loadFlash(lang);
    return { ...saved, passed: Math.min(saved.passed, total) };
  });
  const finished = progress.passed >= total;
  /** The level being looked at or played. Earlier, passed levels can be replayed for practice. */
  const [order, setOrder] = useState(() => Math.min(progress.passed + 1, total));
  const [phase, setPhase] = useState<Phase>(() => (progress.passed >= total ? 'passed' : 'road'));
  const [cards, setCards] = useState<Card[]>([]);
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [given, setGiven] = useState('');

  const level = levels.find((l) => l.order === order);
  const practice = order <= progress.passed && phase !== 'passed';
  const card = cards[step];

  const update = (next: FlashProgress) => {
    setProgress(next);
    saveFlash(lang, next);
  };

  const start = (which = order) => {
    setOrder(which);
    setCards(drawCards(levels, which, progress.misses));
    setStep(0);
    setAttempt((n) => n + 1);
    setPhase('card');
  };

  const answer = (text: string) => {
    if (!card) return;
    const misses = { ...progress.misses };
    if (isCorrect(text, card.accept)) {
      if (misses[card.id]) misses[card.id] -= 1;
      if (!misses[card.id]) delete misses[card.id];
      const cleared = step + 1 >= cards.length;
      update({ misses, passed: cleared ? Math.max(progress.passed, order) : progress.passed });
      if (cleared) setPhase('passed');
      else setStep(step + 1);
    } else {
      misses[card.id] = (misses[card.id] ?? 0) + 1;
      update({ ...progress, misses });
      setGiven(text);
      setPhase('missed');
    }
  };

  const goTo = (which: number) => {
    setOrder(which);
    setPhase('road');
  };

  const reset = () => {
    if (!window.confirm(`Start the ${LANG_NAMES[lang]} road again from level 1? Your progress will be cleared.`)) return;
    clearFlash(lang);
    setProgress({ passed: 0, misses: {} });
    goTo(1);
  };

  if (!level) {
    return (
      <div className="flash">
        <a className="back-link" href="#/flash">Flash cards</a>
        <p>There are no {LANG_NAMES[lang]} levels yet.</p>
      </div>
    );
  }

  const done = phase === 'card' ? step : phase === 'passed' ? CARDS_PER_LEVEL : 0;
  const position = (order - 1) * CARDS_PER_LEVEL + done;
  const atGoal = finished && phase === 'passed' && order === total;

  return (
    <div className="flash">
      <header className="flash-head">
        <a className="back-link" href="#/flash">Flash cards</a>
        <div className="flash-where">
          <h1>
            {LANG_NAMES[lang]} · Level {order} of {total}
          </h1>
          <p>
            {STAGE_NAMES[level.stage]}: {level.title}
            {practice && ' (practice)'}
          </p>
        </div>
        <ol className="pips" aria-label={`${done} of ${CARDS_PER_LEVEL} cards answered`}>
          {Array.from({ length: CARDS_PER_LEVEL }, (_, i) => (
            <li key={i} className={i < done ? 'pip pip-done' : phase === 'card' && i === done ? 'pip pip-now' : 'pip'} />
          ))}
        </ol>
      </header>

      <div className="road">
        <RoadScene stages={stages} position={position} passed={progress.passed} />
      </div>

      <section className="flash-panel" aria-live="polite">
        {phase === 'road' && (
          <div className="flash-message">
            <h2>
              Level {order}: {level.title}
            </h2>
            <p>
              {practice
                ? 'You have passed this level. Replaying it is practice and does not change your place on the road.'
                : `Five cards. Answer all five in a row to reach the next gate. One wrong answer sends you back to the start of level ${order}.`}
            </p>
            <div className="flash-actions">
              <button className="btn btn-primary btn-large" autoFocus onClick={() => start()}>
                {practice ? `Practice level ${order}` : `Start level ${order}`}
              </button>
              {practice && !finished && (
                <button className="btn btn-large" onClick={() => goTo(progress.passed + 1)}>
                  Back to level {progress.passed + 1}
                </button>
              )}
            </div>
          </div>
        )}

        {phase === 'card' && card && (
          <>
            <p className="card-count">
              Card {step + 1} of {cards.length}
            </p>
            <CardPanel key={`${attempt}-${card.id}`} card={card} onSubmit={answer} />
          </>
        )}

        {phase === 'missed' && card && (
          <div className="card card-missed">
            <h2>Not quite. Back to the start of level {order}.</h2>
            <CardFace card={card} />
            <dl className="card-verdict">
              <div>
                <dt>You typed</dt>
                <dd className="wrong">{given}</dd>
              </div>
              <div>
                <dt>Answer</dt>
                <dd className="right">{card.accept[0]}</dd>
              </div>
            </dl>
            <p className="card-explain">{card.explain}</p>
            <div className="flash-actions">
              <button className="btn btn-primary btn-large" autoFocus onClick={() => start()}>
                Try level {order} again
              </button>
            </div>
          </div>
        )}

        {phase === 'passed' && (
          <div className="flash-message">
            {atGoal ? (
              <>
                <h2>You reached the flag.</h2>
                <p>
                  All {total} {LANG_NAMES[lang]} levels passed. Pick any level below to keep it fresh, or walk the road
                  again from the start.
                </p>
                <div className="flash-actions">
                  <button className="btn btn-large" onClick={reset}>
                    Start the road again
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>Level {order} passed.</h2>
                <p>Five out of five.</p>
                <div className="flash-actions">
                  <button className="btn btn-primary btn-large" autoFocus onClick={() => goTo(Math.min(progress.passed + 1, total))}>
                    {order < progress.passed ? `Back to level ${progress.passed + 1}` : `On to level ${order + 1}`}
                  </button>
                  <button className="btn btn-large" onClick={() => start()}>
                    Practice it again
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>

      <details className="flash-levels" open={atGoal || undefined}>
        <summary>
          All levels ({progress.passed} of {total} passed)
        </summary>
        <ol>
          {levels.map((l) => {
            const state = l.order <= progress.passed ? 'passed' : l.order === progress.passed + 1 ? 'current' : 'locked';
            return (
              <li key={l.order} className={`flash-level flash-level-${state}`}>
                <b>{l.order}</b>
                <span className="flash-level-title">{l.title}</span>
                <span className="flash-level-stage">{STAGE_NAMES[l.stage]}</span>
                {state === 'locked' ? (
                  <span className="flash-level-state">Locked</span>
                ) : (
                  <button className="btn btn-ghost" onClick={() => goTo(l.order)} disabled={phase === 'card'}>
                    {state === 'passed' ? 'Practice' : 'Go to'}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        {progress.passed > 0 && !atGoal && (
          <button className="btn btn-ghost" onClick={reset}>
            Clear progress and start again
          </button>
        )}
      </details>
    </div>
  );
}
