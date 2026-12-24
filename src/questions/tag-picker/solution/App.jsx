import { useState } from 'react';
import { SKILLS } from './data';
import './styles.css';

const MAX_SUGGESTIONS = 5;
const LIMIT = 5;

export default function App() {
  const [text, setText] = useState('');
  const [selected, setSelected] = useState([]);
  const [active, setActive] = useState(-1);

  const query = text.trim().toLowerCase();
  const full = selected.length >= LIMIT;

  // Everything shown is derived from `text` and `selected` on each render.
  const options = query
    ? SKILLS.filter((skill) => skill.toLowerCase().includes(query) && !selected.includes(skill)).slice(0, MAX_SUGGESTIONS)
    : [];
  const alreadyExists = [...SKILLS, ...selected].some((skill) => skill.toLowerCase() === query);
  const canCreate = query !== '' && !alreadyExists && !full;

  function add(skill) {
    if (full) return;
    setSelected([...selected, skill]);
    setText('');
    setActive(-1);
  }

  function remove(skill) {
    setSelected(selected.filter((s) => s !== skill));
  }

  function onChange(event) {
    setText(event.target.value);
    setActive(-1);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown' && options.length > 0) {
      event.preventDefault();
      setActive((active + 1) % options.length);
    } else if (event.key === 'ArrowUp' && options.length > 0) {
      event.preventDefault();
      setActive(active <= 0 ? options.length - 1 : active - 1);
    } else if (event.key === 'Enter') {
      if (active >= 0 && options[active]) add(options[active]);
    } else if (event.key === 'Escape') {
      setText('');
      setActive(-1);
    } else if (event.key === 'Backspace' && text === '' && selected.length > 0) {
      remove(selected[selected.length - 1]);
    }
  }

  function highlight(skill) {
    const start = skill.toLowerCase().indexOf(query);
    const end = start + query.length;
    return (
      <>
        {skill.slice(0, start)}
        <mark>{skill.slice(start, end)}</mark>
        {skill.slice(end)}
      </>
    );
  }

  return (
    <main className="picker">
      <h1>Your skills</h1>

      <ul className="selected" aria-label="Selected skills">
        {selected.map((skill) => (
          <li key={skill} className="tag">
            <span>{skill}</span>
            <button type="button" aria-label={`Remove ${skill}`} onClick={() => remove(skill)}>
              ×
            </button>
          </li>
        ))}
      </ul>

      <input
        type="text"
        className="field"
        aria-label="Add skill"
        placeholder={full ? 'Limit reached' : 'Type to search skills'}
        value={text}
        disabled={full}
        onChange={onChange}
        onKeyDown={onKeyDown}
      />

      {options.length > 0 && (
        <ul className="suggestions" role="listbox" aria-label="Suggestions">
          {options.map((skill, index) => (
            <li key={skill} role="option" aria-selected={index === active} onClick={() => add(skill)}>
              {highlight(skill)}
            </li>
          ))}
        </ul>
      )}

      {canCreate && (
        <button type="button" className="create" onClick={() => add(text.trim())}>
          Create "{text.trim()}"
        </button>
      )}

      <p className="counter" data-testid="counter">
        {selected.length} / {LIMIT}
      </p>
    </main>
  );
}
