---
phase: 1
title: "Project scaffold, CI, and deploy"
status: completed
priority: P1
effort: "4h"
dependencies: []
---

# Phase 1: Project scaffold, CI, and deploy

## Goal

An empty Vite and React app builds, passes CI, and is live on GitHub Pages.

## Context

- Project root: `/home/bim-dev/learning/system-design/`. The folder holds `plans/` already. It is not a git repository yet.
- Hosting: GitHub Pages through GitHub Actions. GitHub Pages has no SPA fallback, so the build copies `index.html` to `404.html`.
- Creating the GitHub repository is an outward-facing action. Ask the user for the repository name and owner before you create it. This is the only question in this phase.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`
- Create: `/home/bim-dev/learning/system-design/src/main.tsx`, `src/app.tsx`, `src/styles.css`
- Create: `/home/bim-dev/learning/system-design/.github/workflows/deploy.yml`
- Create: `/home/bim-dev/learning/system-design/README.md`, `.gitignore`

## Tasks & Steps

1. Run `git init` in the project root.
2. Scaffold Vite with the `react-ts` template into the project root. Keep `plans/`.
3. Add these dependencies: `react-router`, `@mdx-js/rollup`, `remark-gfm`, `remark-frontmatter`, `remark-mdx-frontmatter`, `yaml`, `zod`, `tailwindcss`, `@tailwindcss/vite`, `mermaid`.
4. Add these dev dependencies: `vitest`, `@testing-library/react`, `jsdom`, `@playwright/test`, `eslint`, `typescript-eslint`, `prettier`.
5. Set `base` in `vite.config.ts` from an environment variable, so that the build works at the repository subpath on GitHub Pages.
6. Add the npm scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:e2e`, `check:content` (an empty script until phase 2).
7. Add a `postbuild` step that copies `dist/index.html` to `dist/404.html`.
8. Write `deploy.yml`. On push to `main`, it runs `typecheck`, `lint`, `test`, `check:content`, and `build`, then deploys `dist/` with `actions/deploy-pages`.
9. Write a short `README.md`: what the site is, how to run it, and where the plan is.
10. Ask the user for the repository name. Create the repository with `gh repo create`, push, and turn on GitHub Pages with the Actions source.

## Verification

- `npm run typecheck && npm run lint && npm run test && npm run build` passes on your machine.
- The GitHub Actions run is green, and the Pages URL shows the empty app.
- A deep link such as `<pages-url>/map` loads the app (the 404 fallback works).

## Risks

- A wrong `base` path gives a blank page on Pages. Test with `npm run preview` and the same base value.

## Progress (2026-12-09)

- Done: steps 1 to 9. Local checks pass: typecheck, lint, 50 unit tests, 10 Playwright runs (desktop and phone), and the build (first load 123 KB gzip).
- Done: step 10. Repository `thinhis-dev/system-design-breadth-first` (public), Pages from GitHub Actions, live at https://thinhis-dev.github.io/system-design-breadth-first/. CI is green; deep links such as `/map` load through the 404 fallback.
- `plans/reports/` is git-ignored: the working notes name private local files and stay off the public repository.
- CI runs `check:content -- --allow-pending` until phase 9, because topics link to topics that later phases write.
