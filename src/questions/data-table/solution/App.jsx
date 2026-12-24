import { useState } from 'react';
import { PEOPLE } from './data';
import './styles.css';

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'team', label: 'Team' },
  { key: 'city', label: 'City' },
  { key: 'salary', label: 'Salary' },
];

const money = (amount) => '$' + amount.toLocaleString('en-US');

export default function App() {
  const [people, setPeople] = useState(PEOPLE);
  const [sort, setSort] = useState({ key: null, direction: 'none' });
  const [filter, setFilter] = useState('');
  const [team, setTeam] = useState('');
  const [selected, setSelected] = useState([]); // ids

  // ascending -> descending -> back to the original order
  function toggleSort(key) {
    if (sort.key !== key) setSort({ key, direction: 'ascending' });
    else if (sort.direction === 'ascending') setSort({ key, direction: 'descending' });
    else setSort({ key: null, direction: 'none' });
  }

  const query = filter.trim().toLowerCase();
  let rows = people.filter(
    (p) =>
      (team === '' || p.team === team) &&
      [p.name, p.team, p.city].some((value) => value.toLowerCase().includes(query)),
  );
  if (sort.key) {
    const sign = sort.direction === 'ascending' ? 1 : -1;
    rows = [...rows].sort((a, b) => {
      const x = a[sort.key];
      const y = b[sort.key];
      const order = typeof x === 'number' ? x - y : x.localeCompare(y, 'en', { sensitivity: 'base' });
      return sign * order;
    });
  }

  const teams = [...new Set(PEOPLE.map((p) => p.team))].sort();
  const chosen = people.filter((p) => selected.includes(p.id));
  const allVisibleSelected = rows.length > 0 && rows.every((p) => selected.includes(p.id));

  function toggleRow(id) {
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  }

  function toggleAll() {
    const visible = rows.map((p) => p.id);
    if (allVisibleSelected) setSelected(selected.filter((id) => !visible.includes(id)));
    else setSelected([...new Set([...selected, ...visible])]);
  }

  function deleteSelected() {
    setPeople(people.filter((p) => !selected.includes(p.id)));
    setSelected([]);
  }

  return (
    <main className="directory">
      <h1>Team directory</h1>

      <div className="toolbar">
        <input
          type="text"
          aria-label="Filter"
          placeholder="Filter by name, team or city"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select aria-label="Team" value={team} onChange={(e) => setTeam(e.target.value)}>
          <option value="">All teams</option>
          {teams.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setFilter('');
            setTeam('');
          }}
        >
          Clear filters
        </button>
      </div>

      <p className="summary" data-testid="summary">
        {rows.length} {rows.length === 1 ? 'person' : 'people'}
      </p>

      <div className="bulk">
        <span data-testid="selection">
          {chosen.length} selected, {money(chosen.reduce((sum, p) => sum + p.salary, 0))} total
        </span>
        <button type="button" onClick={deleteSelected} disabled={chosen.length === 0}>
          Delete selected
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">
              <input type="checkbox" aria-label="Select all" checked={allVisibleSelected} onChange={toggleAll} />
            </th>
            {COLUMNS.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={column.key === 'salary' ? 'number' : undefined}
                aria-sort={sort.key === column.key ? sort.direction : 'none'}
              >
                <button type="button" onClick={() => toggleSort(column.key)}>
                  {column.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((person) => (
            <tr key={person.id}>
              <td>
                <input
                  type="checkbox"
                  aria-label={`Select ${person.name}`}
                  checked={selected.includes(person.id)}
                  onChange={() => toggleRow(person.id)}
                />
              </td>
              <th scope="row">{person.name}</th>
              <td>{person.team}</td>
              <td>{person.city}</td>
              <td className="number">{money(person.salary)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td className="empty" colSpan={COLUMNS.length + 1}>
                No results
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
