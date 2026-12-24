# Code Prepper

Timed, project-style interview practice. Each exercise is one small project split
into four levels; passing a level's hidden tests unlocks the next. There is a
60-minute clock and three hints plus a worked solution at every level.

- **Front end**: React (JavaScript). Your component is mounted in a sandboxed frame and
  the tests click and type in the real DOM. A live preview updates as you type.
- **Back end**: Python. Your code runs in the browser with Pyodide and is checked by
  `unittest` tests.

There is also a **flash card game** for learning and relearning syntax by repetition, in
Python or TypeScript. See [Flash cards](#flash-cards).

Everything runs in the browser; there is no server. Progress is saved in `localStorage`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. The first Python run downloads the Python runtime
(about 10 MB, from cdn.jsdelivr.net) and the editor loads from the same CDN, so the
first visit needs a connection.

Other commands:

- `npm run build` typechecks and builds a static site into `dist/`.
- `npm run verify` runs each Python reference solution against its tests with your local `python3`.
- `npm run verify:cards` checks every flash card's answer by running its code (needs `python3`).
- Add `?dev` to the URL (`http://localhost:5173/?dev#/q/kanban-board`) to get a
  "Load solution" button, useful for checking a question you are writing.

## Add a question

A question is a folder in `src/questions/`; it is picked up automatically.

```
src/questions/<id>/
  meta.ts            title, track, language ('python' | 'react'), editable files
  levels/1.md ...    the task for each level
  hints/1.md ...     hints separated by lines containing only ---; the last block is the solution
  starter/           files the candidate starts with
  solution/          reference solution that passes every level
  tests/level1.py    Python: unittest cases; the docstring is the name shown to the candidate
  tests/level1.js    React: test(name, async () => { ... }) with render, screen, within,
                     user (user-event), expect, waitFor, localStorage available as globals
```

React questions must default-export the component from `App.jsx`. Tests for all
unlocked levels run together, so later work cannot silently break an earlier level.

## Flash cards

Open `#/flash` (or "Flash cards" on the home page) and pick Python or TypeScript. An 8-bit
walker follows a road to a flag on the horizon; each level is a stretch of road with a
numbered gate.

- A level is 5 cards, and every answer is typed. Quote style, spacing around punctuation
  and a trailing `;` are ignored; letter case is not.
- All 5 right passes the level. One wrong answer shows the answer and why, then restarts
  the level with a new draw. Passed levels are never lost and can be replayed for practice.
- Each level draws 4 cards from its own pool plus 1 review card from an earlier level.
  Cards you have missed come up more often. An attempt starts with the review card, then
  goes from the level's simpler cards to its harder ones.
- The road climbs slowly. Python has 26 levels: starter (one-line basics, no tricks),
  easy, moderate, a "catches" level for the classic gotchas, advanced, then multi-line
  snippets. TypeScript has 30, with a block of JavaScript helper levels after the catches.

A level is one file, `src/flashcards/decks/<lang>/NN-slug.ts`, exporting a `FlashLevel`
with at least 10 cards, written from simpler to harder (see `src/flashcards/types.ts`).
Card kinds:

- `output`: type what the code prints. With `verify: 'compile'` it is a type question, and
  the hidden `check` holds `type _c = Expect<Equal<T, ___>>;`.
- `fill`: type what replaces the one `___` in `code`; `expect` is what the filled code prints.
- `recall`: name a keyword or method. Not machine-checked; at most 2 per level.

Run `npm run verify:cards` after editing (`npm run verify:cards -- python/03` for one
file). It runs each card and compares the output with the stated answer, tries every
accepted answer of a fill card, and typechecks every TypeScript card.

## Limits

- Python questions are pure Python: no sockets, databases or extra packages.
- React questions can import `react` and their own files only.
- In the React sandbox `localStorage` is an in-memory stand-in, so preview data does not
  survive a browser refresh.

## License

MIT. See [LICENSE](LICENSE).
