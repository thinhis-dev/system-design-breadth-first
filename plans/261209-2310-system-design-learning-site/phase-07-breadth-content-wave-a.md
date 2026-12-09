---
phase: 7
title: "Breadth content wave A: stages 1 to 5"
status: completed
priority: P1
effort: "3d"
dependencies: [6]
---

# Phase 7: Breadth content wave A: stages 1 to 5

## Goal

All 44 topics in stages 1 to 5 have a complete breadth layer in English. The load balancer topic is done in phase 6, so 43 topics remain.

## Scope

The topic ids, tiers, prerequisites, go-deeper titles, and starting references come from [the topic inventory](research/researcher-01-topic-inventory.md).

| Stage | Folder | Topics | Core | Advanced |
|---|---|---|---|---|
| S1 Single server and fundamentals | `s01-fundamentals` | 11 | 10 | 1 |
| S2 Database basics | `s02-database-basics` | 12 | 9 | 3 |
| S3 Scaling the application tier | `s03-app-tier` | 6 | 3 | 3 |
| S4 Load balancing and proxies | `s04-load-balancing` | 6 | 6 | 0 |
| S5 Caching and CDN | `s05-caching-cdn` | 9 | 6 | 3 |

## Breadth layer for one topic

A breadth layer has these parts:

- `Problem` at breadth: the symptom, in three to six sentences
- `Solution` at breadth: what the component does and why, in one short paragraph
- `Keywords` at breadth: three to five terms, each with a one-line definition
- `GoDeeper`: the titles from the inventory
- one `Diagram` when a picture helps
- two diagnostic questions and two check questions, with at least one "what breaks?" scenario per stage
- `sources` in the frontmatter: at least two ids

The `related` field lists the "you should also know" topics. Take them from the inventory's prerequisites and go-deeper titles, and add topics from later stages that answer the same symptom.

## Per-topic workflow (phases 8 to 11 use it too)

1. Run `npm run new-topic <stage> <id>`.
2. Fill the frontmatter from the inventory.
3. Read at least two sources from the inventory. Prefer free sources. Use a paywalled source only when no free source covers the point, and never as the only source.
4. Close the sources. Write notes in your own words, then write the layer from the notes.
5. Write the quiz. Build wrong answers from real mistakes, for example "add a cache" when the real problem is write load.
6. Run `npm run check:content`.
7. Run the review checklist from the content guide.

## Parallel work

Stages are independent folders. One writer (a subagent or a session) owns one stage folder. Only the controller session edits `content/sources.yaml`, `content/stages.yaml`, and the content guide. A writer sends new source entries to the controller instead of editing `sources.yaml`.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/content/topics/s01-fundamentals/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s02-database-basics/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s03-app-tier/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s04-load-balancing/*/en.mdx`, `quiz.en.yaml` (not `load-balancer`)
- Create: `/home/bim-dev/learning/system-design/content/topics/s05-caching-cdn/*/en.mdx`, `quiz.en.yaml`
- Modify: `/home/bim-dev/learning/system-design/content/sources.yaml` (controller only)

## Tasks & Steps

1. Write stage S1 first, alone. It sets the voice for the rest. The mentor reviews two S1 topics before the other stages start.
2. Write S2 to S5 in parallel, one writer per stage.
3. Merge the new source entries into `sources.yaml`.
4. Fill the `related` fields after all stages exist, so every link points to a real topic.

## Verification

- `npm run check:content` passes, and all 44 topics exist.
- The topic map shows every topic of stages 1 to 5 with its tier.
- A sample of two topics per stage passes the review checklist.

## Progress (2026-12-09)

- Step 1 done: all 11 S1 topics have a breadth layer and quiz (2 diagnostic and 2 check questions each, at least one scenario per topic). Each topic renders on all three paths, on desktop and phone, with no errors.
- Three Cloudflare Learning pages return 403 to scripts, so the S1 topics cite MDN and Wikipedia pages instead. Eight new sources were added to `content/sources.yaml`.
- Waiting: the mentor reviews two S1 topics before S2 to S5 start.
- Steps 2 to 4 done (2026-12-10): the mentor approved the S1 tone. S2 to S5 were written by one writer (the mentor asked for at most two writers at once). All 44 topics exist, the writer's 12 new sources are merged, and `related` fields are filled from the inventory; links to S9 and case studies stay pending.
- `hi-dealing-with-contention` is now marked paywall: only its intro is readable for free.
