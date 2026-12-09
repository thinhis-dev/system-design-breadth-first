---
phase: 10
title: "Detail layer for core topics"
status: pending
priority: P2
effort: "4d"
dependencies: [9]
---

# Phase 10: Detail layer for core topics

## Goal

Every core topic has a complete "some detail" layer: full solution, all keywords, cost, trade-offs, short answers for the go-deeper items, references, and detail-level quiz questions.

## Context

- This phase starts after v1. The mentor uses v1 first, and the topic map shows which stages matter most. Work on the stages with the most "heard" and "unknown" ratings first.
- The per-topic workflow is the one in [phase 7](phase-07-breadth-content-wave-a.md), with the detail layer as the target.

## Files to Create / Modify

- Modify: `/home/bim-dev/learning/system-design/content/topics/*/*/en.mdx` (core topics only)
- Modify: `/home/bim-dev/learning/system-design/content/topics/*/*/quiz.en.yaml`
- Modify: `/home/bim-dev/learning/system-design/content/sources.yaml`
- Modify: `/home/bim-dev/learning/system-design/scripts/check-content.ts` (add the detail minimum for core topics)

## Tasks & Steps

1. Add a rule to `check-content`: a core topic needs `Cost`, `TradeOffs`, and `References` sections at detail level, and at least two detail-level quiz questions.
2. Run the check to get the list of core topics that fail. That list is the work queue.
3. Write the detail layer stage by stage, with the phase 7 workflow. Stages can run in parallel, one writer per stage folder.
4. For each go-deeper item, write a short answer of three to six sentences.

## Verification

- `npm run check:content` passes with the new detail rule.
- A sample of five topics passes the review checklist in the content guide.
