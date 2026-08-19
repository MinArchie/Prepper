# Interview Copilot

A personal interview-prep app. Installs to your Android home screen, runs
offline, stores everything on your device, and costs nothing to run.

Not published anywhere — it's yours.

## What's in it

**DSA** — 13 patterns with proper notes (how to recognise the shape from the
question wording, the reusable template, the traps), 35 worked problems, and a
**real Python 3 interpreter**. Not a simulator: actual CPython compiled to
WebAssembly, so `collections`, `heapq`, `itertools` and the rest all work. Each
problem has a test suite you can run against your own attempt.

**Core** — the theory subjects, ordered by return per minute rather than by
syllabus: Python internals (GIL, threading vs multiprocessing, mutability
traps), system design basics, OOP/SOLID + design patterns, DBMS & SQL, GenAI &
ML, operating systems, networking. Each has collapsible notes plus rapid-fire
flashcards with shuffle and a redo-the-ones-you-missed pass.

The DBMS topic has a **live SQLite database** — also via Pyodide — seeded so
that `RANK` and `DENSE_RANK` visibly disagree, one employee has no department,
one department has no employees, and the CEO has no manager. You run the
second-highest-salary query rather than reading it.

**Projects** — one entry per resume project. Markdown notes with `mermaid`
diagrams, your own question-and-answer cards with a drill mode, and an optional
pull of `README.md` / `system_design.md` straight from a public GitHub repo.

The **Narrative set** button loads the nine questions every project gets asked
— walk me through it, why this approach, hardest bug, what your metric actually
means, what you'd rebuild — each as a fill-in scaffold rather than a blank box.

**Behavioural** — 12 common questions with what each is actually testing and how
to structure an answer, plus space to write and keep your own.

**Companies** — a folder per company for rounds, questions and notes.

**Calendar** — not built yet. The Android share-target plumbing is already wired
up, so sharing an email into the app works today; parsing it into an event is
the next piece.

## Running it

```bash
npm install
npm run icons     # one time — generates the app icons
npm run dev
```

Open http://localhost:5173.

To see it on your phone over WiFi, `npm run dev:lan` and use the network URL it
prints. Note that over plain HTTP the browser won't let you install it to the
home screen or cache offline — for that you need HTTPS, i.e. deploy it.

## Putting it on your phone properly

GitHub Pages, free, and the workflow is already written.

```bash
git init
git add -A
git commit -m "Interview Copilot"
gh repo create interview-copilot --private --source=. --push
```

Then in the repo: **Settings → Pages → Source → GitHub Actions**. Push to `main`
and it builds and deploys itself.

Open the Pages URL on your phone in Chrome, then **menu → Add to Home screen**.
It gets an icon, opens fullscreen without browser chrome, and works offline.

> A private repo needs GitHub Pro for Pages. If you don't have it, make the repo
> public — there's nothing secret in the code, and your notes never leave your
> phone.

## The optional API key

Everything works without one. If you add a free
[Google AI Studio key](https://aistudio.google.com/apikey) in Settings — no card
required — four extra things light up:

- **Deep dive** on a project: turns your README into structured revision notes
- **Suggest cards**: generates likely interview questions about a project
- **Research** a company: process breakdown and commonly reported questions
- **Draft** a behavioural answer tailored to your profile

The key lives in this browser's IndexedDB on your device, is sent only to
Google's endpoint when you press one of those buttons, and is deliberately
excluded from backup exports.

Company research comes from the model's general knowledge, **not a live web
search**, so treat specifics as a starting point rather than fact.

## Your data

There is no server and no account. Everything is in your browser's storage. If
you clear browser data or lose the phone, it's gone — **Settings → Export
backup** occasionally.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run dev:lan` | Dev server reachable from your phone on the same WiFi |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run icons` | Regenerate app icons from the SVG in `scripts/make-icons.mjs` |
| `npm run verify` | Both checks below |
| `npm run verify:dsa` | Run every problem's solution against its tests in real Python |
| `npm run verify:sql` | Run every SQL playground example against real sqlite3 |

`npm run verify` needs `python` on your PATH. Run it after touching anything in
`src/data/` — it catches the worst failure mode in the app, which is a broken
test telling you a correct answer is wrong.

## Adding your own problems

`src/data/problems.ts`. Copy an existing entry — the fields are `statement`,
`approach`, `solution`, `starter` and `tests`. Tests are plain Python using an
injected `check(actual, expected, label)` helper:

```python
check(two_sum([2, 7, 11, 15], 9), [0, 1], "basic")
```

Then `npm run verify` to confirm the reference solution passes.

Patterns live in `src/data/patterns.ts`, behavioural questions in
`src/data/behavioural.ts`.

## Adding your own Core topics

`src/data/core/` — one file per subject, registered in `index.ts`. A topic is
`sections` (markdown, mermaid supported) plus `rapidFire` (question/answer
pairs for the drill). `priority` controls the cram order on the Core home
screen; `estMinutes` feeds the "time left" estimate.

To add a SQL playground to a topic, set `sqlPlayground: true`. The schema and
example queries live in `src/lib/python/sql.ts`.

## How it's put together

- **Vite + React + TypeScript**, no backend
- **Pyodide** (CPython → WASM) in a Web Worker, so a runaway loop can't freeze
  the UI and Stop can terminate it
- **IndexedDB** via `idb-keyval` for all user data
- **marked + DOMPurify** for markdown — content pulled from GitHub is untrusted
  and is sanitised before rendering
- **mermaid**, lazy-loaded, so the ~2MB only downloads on a screen with a diagram
- **vite-plugin-pwa** for the service worker, offline caching and the manifest

Pyodide is pinned in `src/lib/python/worker.ts` and downloaded from a CDN on
first run (~7MB), then cached by the service worker and available offline.
