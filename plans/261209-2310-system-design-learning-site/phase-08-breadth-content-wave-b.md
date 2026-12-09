---
phase: 8
title: "Breadth content wave B: stages 6 to 9"
status: in-progress
priority: P1
effort: "3d"
dependencies: [6]
---

# Phase 8: Breadth content wave B: stages 6 to 9

## Goal

All 55 topics in stages 6 to 9 have a complete breadth layer in English.

## Scope

The topic data comes from [the topic inventory](research/researcher-01-topic-inventory.md). The breadth layer, the per-topic workflow, and the parallel-work rules are the ones in [phase 7](phase-07-breadth-content-wave-a.md).

| Stage | Folder | Topics | Core | Advanced |
|---|---|---|---|---|
| S6 Scaling data (S6a replication and partitioning, S6b specialized stores) | `s06-scaling-data` | 14 | 7 | 7 |
| S7 Async processing, queues, and streams | `s07-async` | 16 | 10 | 6 |
| S8 Service communication and APIs | `s08-apis-communication` | 9 | 7 | 2 |
| S9 Distributed fundamentals | `s09-distributed` | 16 | 8 | 8 |

## Stage notes

- S6 has two parts. Keep them as two groups on the stage page, in the order S6a then S6b, with an `order` range for each group.
- S9 stays at the "what and why" level. Example: for consensus, the reader learns why a cluster needs one leader and what Raft gives. The reader does not learn the Raft proofs.
- Many S9 topics name a paper. The breadth layer cites the paper in `sources` but explains it in plain words. The full paper reading belongs to phase 11.
- This phase can run at the same time as phase 7. When an S6 to S9 topic lists a prerequisite from stages 1 to 5 that does not exist yet, keep the id. `check:content` passes at the end of both phases.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/content/topics/s06-scaling-data/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s07-async/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s08-apis-communication/*/en.mdx`, `quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/content/topics/s09-distributed/*/en.mdx`, `quiz.en.yaml`
- Modify: `/home/bim-dev/learning/system-design/content/sources.yaml` (controller only)

## Tasks & Steps

1. Write the four stages in parallel, one writer per stage folder.
2. Merge the new source entries into `sources.yaml`.
3. After phases 7 and 8 are both done, fill the `related` fields across all stages.

## Verification

- `npm run check:content` passes, and all 55 topics exist.
- A sample of two topics per stage passes the review checklist.

## Progress (2026-12-10)

- S6, S7 and S8 are done: 39 topics, written by one writer. The 7 new sources are merged and the `aws-sqs-fifo` URL is updated.
- S9 is deferred by the mentor. The stage shows as "Coming soon". Links to S9 topic ids stay as pending links, so `--allow-pending` must stay in CI until S9 is written or those links are removed.
- All 83 topics render on desktop (breadth and deep paths) and on a phone with no errors, failed diagrams, clipped labels or overflow.
