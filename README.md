# Code Prepper

Timed, project-style interview practice. Each exercise is one small project split
into four levels; passing a level's hidden tests unlocks the next. There is a
60-minute clock and three hints plus a worked solution at every level.

- **Front end**: React (JavaScript). Your component is mounted in a sandboxed frame and
  the tests click and type in the real DOM. A live preview updates as you type.
- **Back end**: Python. Your code runs in the browser with Pyodide and is checked by
  `unittest` tests.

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

## Limits

- Python questions are pure Python: no sockets, databases or extra packages.
- React questions can import `react` and their own files only.
- In the React sandbox `localStorage` is an in-memory stand-in, so preview data does not
  survive a browser refresh.

## License

MIT. See [LICENSE](LICENSE).
