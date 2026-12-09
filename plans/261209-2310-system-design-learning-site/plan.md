---
title: "System design learning site"
description: "A React site that teaches system design breadth first and shows the reader what they do not know yet."
status: in-progress
priority: P2
effort: 24d
tags: [feature, frontend, docs]
blockedBy: []
blocks: []
created: 2026-12-09
---

# System design learning site

## Overview

A static React site for system design revision. The main reader is the mentor (about 90 percent of the use). Interns use it as a reference. The site teaches breadth first. Its main job is to show the reader what they do not know yet, not to explain one system in full depth.

The brainstorm and the decisions are in [the brainstorm report](../reports/brainstorm-261209-2300-system-design-learning-site.md). The topic inventory is in [researcher-01-topic-inventory.md](research/researcher-01-topic-inventory.md).

## Outcome

- The reader picks a path: breadth, some detail, or full detail. The path controls which layers of a topic show, and which advanced topics are marked optional.
- Each topic page has these layers: problem, solution and why, keywords, what it costs, quiz, go deeper, and references.
- Four features show the reader their gaps: a topic map with self-ratings, a diagnostic quiz before each topic, "you should also know" links, and a review queue for missed questions.
- Topics follow one growing system that breaks step by step. Case studies come at the end.
- The site is public on GitHub Pages. Progress lives in the browser (localStorage) only.

## Constraints

- Stack: Vite, React, TypeScript, MDX, React Router, Tailwind CSS. No backend.
- English first. Vietnamese comes after v1, with English technical terms kept.
- All text is original. Sources are cited per topic. No text or diagrams are copied from copyrighted books or paid courses. The system-design-primer (CC BY 4.0) can be adapted with attribution.
- Every topic uses at least two independent sources. The primer alone is not enough.
- Topic areas: core building blocks, distributed fundamentals, and case studies. Operations (observability, deployment) is out of scope.

## Decisions from research

- The inventory has 99 topics in 9 stages (66 core, 33 advanced), 18 case studies, and a capstone. It draws on these sources:
  - the primer
  - Alex Xu volumes 1 and 2 (ByteByteGo)
  - Designing Data-Intensive Applications (DDIA)
  - Hello Interview
  - awesome-system-design lists
  - the questions ebook
  - classic papers
  - official docs
- The researcher changed the stage order. REST basics moved to S1. Consistent hashing moved to S4, and idempotency moved to S7. S6 has two parts.
- Advanced topics show on the breadth path as cards marked "optional". They are not hidden.
- Multi-region and CRDTs stay advanced. They need most of S6 and S9 first.
- The capstone `scale-to-millions` sits with the case studies. The home page links to it as the overview.
- Paywalled references are allowed only next to a free source. Every topic needs at least one free source.
- The DDIA chapter list comes from a community site (2nd edition), because the publisher blocks fetching. The Grokking site gave only problem titles.

## Non-goals

- User accounts, cloud sync, or export and import of progress.
- Full-text search, comments, or analytics.
- Hands-on lab code. Phase 13 writes the lab ladder outline only.
- Deep coverage of one system. Case studies stay at "which blocks, and why".

## Acceptance criteria for v1 (phases 1 to 9)

- The site builds in CI and is live on GitHub Pages.
- A reader can choose a path, and topic pages and the topic map change to match.
- Every topic in the inventory has a complete breadth layer in English, with at least two diagnostic questions and two check questions.
- The load balancer topic is complete at all three depths.
- Self-ratings, quiz results, and the review queue survive a page reload.
- `npm run check:content` passes: valid frontmatter, known prerequisite ids, known source ids, and the minimum quiz count per topic.

## Phases

| # | Phase | Effort | Depends on | Status |
|---|---|---|---|---|
| 1 | [Project scaffold, CI, and deploy](phase-01-project-scaffold-ci-deploy.md) | 4h | none | completed |
| 2 | [Content model and authoring guide](phase-02-content-model-authoring-guide.md) | 6h | 1 | completed |
| 3 | [App shell, paths, and topic page](phase-03-app-shell-paths-topic-page.md) | 8h | 2 | completed |
| 4 | [Learning engine: map, quiz, review](phase-04-learning-engine-map-quiz-review.md) | 10h | 3 | completed |
| 5 | [Diagrams and interactive demos](phase-05-diagrams-interactive-demos.md) | 10h | 3 | completed |
| 6 | [Pilot topic: load balancer at all depths](phase-06-pilot-topic-load-balancer.md) | 5h | 4, 5 | completed |
| 7 | [Breadth content wave A: stages 1 to 5](phase-07-breadth-content-wave-a.md) | 3d | 6 | completed |
| 8 | [Breadth content wave B: stages 6 to 9](phase-08-breadth-content-wave-b.md) | 3d | 6 | completed for S6 to S8; S9 deferred (shown as coming soon) |
| 9 | [Case studies at breadth level](phase-09-case-studies-breadth.md) | 2d | 7, 8 | pending |
| 10 | [Detail layer for core topics](phase-10-detail-layer-core-topics.md) | 4d | 9 | pending |
| 11 | [Deep layer and advanced topics](phase-11-deep-layer-advanced-topics.md) | 4d | 10 | pending |
| 12 | [Vietnamese translation](phase-12-vietnamese-translation.md) | 4d | 9 | pending |
| 13 | [Hands-on lab ladder outline](phase-13-hands-on-lab-ladder-outline.md) | 3h | 9 | pending |

v1 is phases 1 to 9. Phases 10 to 13 come after v1, in any order that the mentor picks. Phases 7 and 8 can run in parallel because each one owns different stage folders.

## Architecture

```mermaid
flowchart LR
  subgraph Content["content/ (authored)"]
    T["topics/&lt;stage&gt;/&lt;id&gt;/en.mdx"]
    Q["topics/&lt;stage&gt;/&lt;id&gt;/quiz.en.yaml"]
    S["sources.yaml"]
    ST["stages.yaml"]
  end
  subgraph Build["build time"]
    G["import.meta.glob loader"]
    C["check-content script (zod)"]
  end
  subgraph App["React app (browser)"]
    R["Router: home, map, topic, review, cases"]
    P["Path filter: layers and topic set"]
    L["Learning store (localStorage)"]
    UI["Topic page: layers, quiz, demos, Mermaid"]
  end
  T --> G --> R
  Q --> G
  S --> G
  ST --> G
  T --> C
  Q --> C
  R --> UI
  P --> UI
  L <--> UI
```

## Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Content volume (about 90 topics) | v1 takes too long | Breadth layer first. Parallel waves by stage folder. A fixed template per topic. |
| Wrong technical claims | The mentor learns something false | Two sources per topic. A review checklist per topic. Source ids in frontmatter. |
| Copyright | A public site copies protected text | Write from notes, not from pages. Cite only. A source license field in `sources.yaml`. |
| Demo scope grows | Phase 5 takes too long | Five demos at most, each one a single React component with SVG. |
| English and Vietnamese drift | Two versions say different things | The content check compares section ids and quiz ids between locales. |

## Dependencies

None outside this plan.
