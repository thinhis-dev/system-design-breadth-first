---
phase: 9
title: "Case studies at breadth level"
status: pending
priority: P1
effort: "2d"
dependencies: [7, 8]
---

# Phase 9: Case studies at breadth level

## Goal

The capstone and 18 case studies show which building blocks a real system needs and why. They link back to the topics. This phase completes v1.

## Scope

The list and the topic ids for each case study come from the S10 table in [the topic inventory](research/researcher-01-topic-inventory.md). Case 0, `scale-to-millions`, is the capstone. It retells the whole stage story in one page, and the home page links to it.

## Case study template

A case study uses its own sections, with the same `level` rules as topics:

1. Requirements: what the system does, and two or three non-functional needs such as scale or latency.
2. Estimation: a short back-of-envelope calculation (requests per second, storage).
3. High-level design: one Mermaid diagram.
4. Building blocks: a table of the topics used, with one line each on why. Every row links to the topic.
5. The hard part: the one or two problems that make this system special. Example: celebrity fan-out in the news feed.
6. What breaks at 10 times the load.
7. Quiz: two "what breaks?" scenario questions.

Case studies do not go deep. They answer "which blocks, and why", in about ten minutes of reading on the breadth path.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/content/case-studies/*/en.mdx`, `quiz.en.yaml` (19 folders)
- Create: `/home/bim-dev/learning/system-design/src/components/sections/case-sections.tsx`
- Modify: `/home/bim-dev/learning/system-design/src/content/schema.ts` (case-study frontmatter: `uses: [topic ids]`)
- Modify: `/home/bim-dev/learning/system-design/scripts/check-content.ts` (ids in `uses` exist)
- Modify: `/home/bim-dev/learning/system-design/src/pages/topic-page.tsx` (a "used in these case studies" list from the reverse of `uses`)
- Modify: `/home/bim-dev/learning/system-design/src/pages/home-page.tsx` (link to the capstone)

## Tasks & Steps

1. Add the case-study schema, the sections, and the check rule.
2. Write the capstone first. It is the overview that the mentor reads first.
3. Write the 18 case studies in parallel batches, one writer per batch of folders.
4. Add the "used in these case studies" list to topic pages.
5. Remove `--allow-pending` from the `check:content` step in `.github/workflows/deploy.yml`, so CI fails on links to topics that do not exist. If S9 is still deferred, keep the flag or drop the S9 links first.

## Verification

- `npm run check:content` passes, and all 19 case studies exist.
- Every topic used by a case study shows that case study on its page.
- The v1 acceptance criteria in [plan.md](plan.md) all pass. The site on GitHub Pages shows the full v1.
