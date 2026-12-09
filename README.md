# System Design, Breadth First

A static site for system design revision. It teaches breadth first and shows the reader what they do not know yet: a topic map with self-ratings, a diagnostic quiz before each topic, "you should also know" links, and a review queue for missed questions. Topics follow one growing system that breaks step by step, from one server to millions of users.

Progress lives in the browser (localStorage) only. There is no backend.

## Run it

Needs Node 24.

```sh
npm install
npm run dev            # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run build` | Typecheck and build to `dist/` (also writes `dist/404.html` for GitHub Pages) |
| `npm run preview` | Serve the build |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright; builds and serves on port 4173) |
| `npm run check:content` | Validate all content; add `-- --allow-pending` to treat links to unwritten topics as warnings |
| `npm run new-topic <stage-folder> <id> ["Title"]` | Create a topic from the template |

`BASE_PATH` sets the URL prefix for the build, for example `BASE_PATH=/system-design/ npm run build`.

## Where things are

- `content/`: topics (`topics/<stage>/<id>/en.mdx` and `quiz.en.yaml`), case studies, `stages.yaml`, `sources.yaml`, and the topic template in `_template/`.
- `docs/content-guide.md`: how to write a topic, its quiz, and the review checklist.
- `src/`: the React app. Path rules are in `src/learning/path.ts`, the progress store in `src/learning/progress-store.tsx`, demos in `src/demos/`.
- `plans/261209-2310-system-design-learning-site/plan.md`: the plan and its phases.

## Content license

All text is original. Each topic cites its sources by id from `content/sources.yaml`. Material adapted from [The System Design Primer](https://github.com/donnemartin/system-design-primer) is used under CC BY 4.0 with attribution.
