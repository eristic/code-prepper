import { useState } from 'react';
import './styles.css';

const COLUMNS = ['To Do', 'In Progress', 'Done'];

export default function App() {
  // TODO: keep the cards in state. Each card needs at least an id, a title
  // and the column it is in.

  return (
    <main className="board">
      <h1>Kanban</h1>

      {/* TODO: the "New task" form goes here (className="add-form") */}

      <div className="columns">
        {/* TODO: render one <section className="column"> per entry in COLUMNS */}
      </div>
    </main>
  );
}
