---
phase: 3
title: "App shell, paths, and topic page"
status: completed
priority: P1
effort: "8h"
dependencies: [2]
---

# Phase 3: App shell, paths, and topic page

## Goal

The reader picks a path, moves through the stages, and reads topic pages that show only the layers of that path.

## Path rules

| Path | Layers shown | Core topics | Advanced topics |
|---|---|---|---|
| Breadth | breadth | full breadth layer | listed and marked "optional", breadth layer behind a "show anyway" button |
| Some detail | breadth, detail | breadth and detail | breadth layer |
| Full detail | breadth, detail, deep | all layers | all layers |

The path rules live in one pure function `visibleLayers(path, tier)`. Every component uses it, so the rules exist in one place.

## Routes

| Route | Page |
|---|---|
| `/` | Home: what the site is, path picker, "continue where you stopped" |
| `/map` | Topic map (phase 4 adds ratings) |
| `/stage/:stageId` | Stage page: the symptom, then its topics in order |
| `/topic/:id` | Topic page |
| `/cases` and `/case/:id` | Case studies |
| `/review` | Review queue (phase 4) |

## Topic page layout

1. Title, stage, tier badge, prerequisites as links. A prerequisite never blocks the page. An advanced prerequisite shows as "recommended".
2. Diagnostic quiz slot (phase 4).
3. The MDX body, filtered by `visibleLayers`.
4. Check quiz slot (phase 4).
5. "You should also know" slot (phase 4).
6. Previous and next topic in the story order.
7. A path switch on the page, so the reader can go deeper on one topic without changing the global path.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/src/router.tsx`
- Create: `/home/bim-dev/learning/system-design/src/pages/home-page.tsx`, `stage-page.tsx`, `topic-page.tsx`, `case-list-page.tsx`, `case-page.tsx`, `not-found-page.tsx`
- Create: `/home/bim-dev/learning/system-design/src/components/layout/app-layout.tsx`, `side-nav.tsx`, `path-picker.tsx`
- Create: `/home/bim-dev/learning/system-design/src/components/sections/` (one file per section component from phase 2)
- Create: `/home/bim-dev/learning/system-design/src/learning/path.ts` (`visibleLayers`, path type, path stored in localStorage)
- Create: `/home/bim-dev/learning/system-design/src/i18n/en.ts`, `src/i18n/use-locale.ts` (UI strings, locale in localStorage, English fallback)
- Create: `/home/bim-dev/learning/system-design/src/mdx-components.tsx` (maps section names to components)

## Tasks & Steps

1. Write `path.ts` with `visibleLayers` and unit tests for all nine combinations of path and tier.
2. Build the layout: a side nav grouped by stage, a header with the path picker and a language switch (only English is active until phase 12).
3. Build the section components. Each component reads the current path from context and renders nothing when its level is hidden.
4. Build the pages and the router. Load MDX bodies with `React.lazy` per topic, so the first load stays small.
5. Put all UI strings in `i18n/en.ts`. The locale hook loads `vi.mdx` when it exists and falls back to `en.mdx` with a small "English only" note.
6. Keep the layout readable on a phone. Use semantic HTML and keyboard focus styles.

## Verification

- Unit tests for `visibleLayers` pass.
- With the template topic, switching the path changes the visible sections.
- `npm run build` stays under 300 KB of JavaScript for the first load (gzip), not counting lazy chunks.
