import { useState } from 'react';
import { PEOPLE } from './data';
import './styles.css';

export default function App() {
  return (
    <main className="directory">
      <h1>Team directory</h1>

      {/* TODO: the summary line, e.g. "12 people" (className="summary") */}

      <table>
        <thead>
          <tr>{/* TODO: column headers */}</tr>
        </thead>
        <tbody>{/* TODO: one row per person */}</tbody>
      </table>
    </main>
  );
}
