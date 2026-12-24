import { useState, type FormEvent } from 'react';
import type { Card } from './types';

export function CardCode({ code }: { code: string }) {
  const parts = code.split('___');
  return (
    <pre className="card-code">
      <code>
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < parts.length - 1 && <mark className="card-blank">___</mark>}
          </span>
        ))}
      </code>
    </pre>
  );
}

export function CardFace({ card }: { card: Card }) {
  return (
    <>
      <p className="card-prompt">{card.prompt}</p>
      {card.code && <CardCode code={card.code} />}
      {card.kind === 'fill' && card.expect !== undefined && (
        <p className="card-expect">
          Prints <code>{card.expect}</code>
        </p>
      )}
    </>
  );
}

export default function CardPanel({ card, onSubmit }: { card: Card; onSubmit: (answer: string) => void }) {
  const [answer, setAnswer] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (answer.trim()) onSubmit(answer);
  };
  return (
    <form className="card" onSubmit={submit}>
      <CardFace card={card} />
      <div className="card-answer">
        <label className="sr-only" htmlFor="card-answer">
          Your answer
        </label>
        <input
          id="card-answer"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type your answer"
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <button className="btn btn-primary" type="submit" disabled={!answer.trim()}>
          Answer
        </button>
      </div>
    </form>
  );
}
