import RoadScene from '../flashcards/RoadScene';
import { levelsFor } from '../flashcards';
import { CARDS_PER_LEVEL, LANG_NAMES, type FlashLang } from '../flashcards/types';
import { loadFlash } from '../state/flash';

const LANGS: { id: FlashLang; blurb: string }[] = [
  { id: 'python', blurb: 'Starts with one-line basics, climbs through classes, generators and decorators, and ends with multi-line snippets to trace.' },
  {
    id: 'typescript',
    blurb: 'Starts with one-line basics, climbs through generics and type manipulation with the JavaScript helpers interviews assume, and ends with multi-line snippets.',
  },
];

export default function FlashHome() {
  const python = levelsFor('python');
  return (
    <div className="flash flash-home">
      <a className="back-link" href="#/">All exercises</a>
      <h1>Flash cards</h1>
      <p className="flash-lead">
        Walk the road one level at a time. Each level is {CARDS_PER_LEVEL} cards and you type every answer. Get all{' '}
        {CARDS_PER_LEVEL} right to pass the gate; one wrong answer sends you back to the start of that level with a new
        set of cards.
      </p>
      <div className="road">
        <RoadScene stages={python.map((l) => l.stage)} position={0} passed={0} />
      </div>
      <ul className="flash-langs">
        {LANGS.map(({ id, blurb }) => {
          const levels = levelsFor(id);
          const passed = Math.min(loadFlash(id).passed, levels.length);
          const cards = levels.reduce((n, l) => n + l.cards.length, 0);
          const action = passed === 0 ? 'Start' : passed >= levels.length ? 'Review' : 'Continue';
          return (
            <li key={id}>
              <h2>
                <a href={`#/flash/${id}`}>{LANG_NAMES[id]}</a>
              </h2>
              <p>{blurb}</p>
              <p className="flash-lang-meta">
                {levels.length} levels, {cards} cards.{' '}
                {passed === 0 ? 'Not started.' : passed >= levels.length ? 'Road finished.' : `On level ${passed + 1}.`}
              </p>
              <div className="flash-bar" aria-hidden="true">
                <span style={{ width: `${levels.length ? (passed / levels.length) * 100 : 0}%` }} />
              </div>
              <a className="btn btn-primary" href={`#/flash/${id}`} aria-label={`${action} ${LANG_NAMES[id]}`}>
                {action}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
