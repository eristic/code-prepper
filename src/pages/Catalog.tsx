import HourRuler from '../components/HourRuler';
import { questions } from '../questions';
import { attemptState, formatTime, loadBest } from '../state/progress';
import type { Question, Track } from '../types';

const TRACKS: { id: Track; title: string; blurb: string }[] = [
  { id: 'frontend', title: 'Front end', blurb: 'Written in React. Tests click and type in the page you build.' },
  { id: 'backend', title: 'Back end', blurb: 'Written in Python. Unit tests call the service you build.' },
];

const EXAMPLE_SPLITS = [9, 22, 38, 54].map((m) => m * 60_000);

function Row({ q }: { q: Question }) {
  const best = loadBest(q.id);
  const action = { none: 'Start', active: 'Continue', finished: 'Review' }[attemptState(q.id)];
  return (
    <li className="exercise">
      <div className="exercise-main">
        <h3>
          <a href={`#/q/${q.id}`}>{q.title}</a>
        </h3>
        <p>{q.summary}</p>
        <p className="exercise-tags">{q.tags.join(', ')}</p>
      </div>
      <div className="exercise-run">
        <HourRuler limitMs={q.minutes * 60_000} splits={best?.splits ?? []} size="small" />
        <span>
          {best
            ? `Best run: ${best.levels} of ${q.levels.length} levels in ${formatTime(best.elapsedMs)}, ${best.hints} ${best.hints === 1 ? 'hint' : 'hints'}`
            : `${q.minutes} minutes, ${q.levels.length} levels. No run yet.`}
        </span>
      </div>
      <a className="btn btn-primary exercise-action" href={`#/q/${q.id}`} aria-label={`${action} ${q.title}`}>
        {action}
      </a>
    </li>
  );
}

export default function Catalog() {
  return (
    <div className="catalog">
      <header className="catalog-head">
        <div className="brand">Code Prepper</div>
        <h1>One hour. One small project. Four levels.</h1>
        <p>
          Interview practice shaped like the real assessment: you build something that works, and each level's tests
          have to pass before the next one opens. Hints are there at every level when you need them.
        </p>
        <figure className="example-run">
          <HourRuler limitMs={3_600_000} splits={EXAMPLE_SPLITS} size="large" scale />
          <figcaption>An example run. Each flag marks the minute a level's tests passed.</figcaption>
        </figure>
      </header>

      <section className="track track-flash">
        <div className="track-head">
          <h2>Flash cards</h2>
          <p>Python or TypeScript. Typed answers, five cards a level.</p>
        </div>
        <ul className="exercises">
          <li className="exercise">
            <div className="exercise-main">
              <h3>
                <a href="#/flash">The road</a>
              </h3>
              <p>
                Learn and relearn syntax by repetition. Walk a pixel road from easy one-liners to multi-line snippets;
                a wrong answer sends you back to the start of the level.
              </p>
              <p className="exercise-tags">syntax, built-ins, tracing code</p>
            </div>
            <div className="exercise-run" />
            <a className="btn btn-primary exercise-action" href="#/flash" aria-label="Play flash cards">
              Play
            </a>
          </li>
        </ul>
      </section>

      {TRACKS.map((track) => {
        const list = questions.filter((q) => q.track === track.id);
        if (list.length === 0) return null;
        return (
          <section key={track.id} className={`track track-${track.id}`}>
            <div className="track-head">
              <h2>{track.title}</h2>
              <p>{track.blurb}</p>
            </div>
            <ul className="exercises">
              {list.map((q) => (
                <Row key={q.id} q={q} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
