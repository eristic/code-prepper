import { useEffect, useState } from 'react';
import './styles.css';

const COLUMNS = ['To Do', 'In Progress', 'Done'];
const WIP_COLUMN = 1;
const WIP_LIMIT = 3;
const STORAGE_KEY = 'kanban-board';

function loadCards() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cards, setCards] = useState(loadCards);
  const [history, setHistory] = useState([]);
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');
  const [alert, setAlert] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  // Every real change goes through here, so undo and the alert stay in sync.
  function commit(nextCards) {
    setHistory([...history, cards]);
    setCards(nextCards);
    setAlert('');
  }

  function undo() {
    if (history.length === 0) return;
    setCards(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    setAlert('');
  }

  function addCard(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const id = cards.reduce((max, card) => Math.max(max, card.id), 0) + 1;
    commit([...cards, { id, title: trimmed, column: 0 }]);
    setTitle('');
  }

  function moveCard(card, delta) {
    const target = card.column + delta;
    if (target < 0 || target >= COLUMNS.length) return;
    const inProgress = cards.filter((c) => c.column === WIP_COLUMN).length;
    if (target === WIP_COLUMN && inProgress >= WIP_LIMIT) {
      setAlert(`WIP limit reached: In Progress can hold at most ${WIP_LIMIT} tasks.`);
      return;
    }
    commit(cards.map((c) => (c.id === card.id ? { ...c, column: target } : c)));
  }

  function deleteCard(card) {
    commit(cards.filter((c) => c.id !== card.id));
  }

  function startEdit(card) {
    setEditingId(card.id);
    setDraft(card.title);
  }

  function saveEdit(card) {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== card.title) {
      commit(cards.map((c) => (c.id === card.id ? { ...c, title: trimmed } : c)));
    }
    setEditingId(null);
  }

  const query = search.trim().toLowerCase();

  return (
    <main className="board">
      <h1>Kanban</h1>

      <form className="add-form" onSubmit={addCard}>
        <input
          type="text"
          aria-label="New task"
          placeholder="What needs doing?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <div className="toolbar">
        <input
          type="text"
          aria-label="Search tasks"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="button" onClick={undo} disabled={history.length === 0}>
          Undo
        </button>
      </div>

      {alert && (
        <div role="alert" className="alert">
          {alert}
        </div>
      )}

      <div className="columns">
        {COLUMNS.map((name, index) => {
          const inColumn = cards.filter((card) => card.column === index);
          const visible = inColumn.filter((card) => card.title.toLowerCase().includes(query));
          return (
            <section key={name} className="column" aria-label={name}>
              <header>
                <h2>{name}</h2>
                <span className="count" data-testid="count">
                  {inColumn.length}
                </span>
              </header>
              <ul>
                {visible.map((card) => (
                  <li key={card.id} className="card">
                    {editingId === card.id ? (
                      <>
                        <input
                          type="text"
                          aria-label="Edit task"
                          className="card-title"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                        <div className="card-actions">
                          <button type="button" onClick={() => saveEdit(card)}>Save</button>
                          <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="card-title">{card.title}</span>
                        <div className="card-actions">
                          <button
                            type="button"
                            aria-label="Move left"
                            disabled={index === 0}
                            onClick={() => moveCard(card, -1)}
                          >
                            ←
                          </button>
                          <button
                            type="button"
                            aria-label="Move right"
                            disabled={index === COLUMNS.length - 1}
                            onClick={() => moveCard(card, 1)}
                          >
                            →
                          </button>
                          <button type="button" onClick={() => startEdit(card)}>Edit</button>
                          <button type="button" onClick={() => deleteCard(card)}>Delete</button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
