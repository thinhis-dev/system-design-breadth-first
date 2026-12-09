---
phase: 11
title: "Deep layer and advanced topics"
status: pending
priority: P3
effort: "4d"
dependencies: [10]
---

# Phase 11: Deep layer and advanced topics

## Goal

The full-detail path has content: full answers for the go-deeper items of core topics, and detail and deep layers for advanced topics.

## Context

- "Deep" in this site means edge cases, alternatives, and real-world examples. It does not mean a full design of one system. The goal stays "know what you do not know".
- Good sources for this layer: the original papers (Dynamo, Bigtable, GFS, Raft, Spanner, Kafka), Designing Data-Intensive Applications (cite only), and engineering blogs. The topic inventory lists them.

## Files to Create / Modify

- Modify: `/home/bim-dev/learning/system-design/content/topics/*/*/en.mdx`
- Modify: `/home/bim-dev/learning/system-design/content/topics/*/*/quiz.en.yaml`
- Modify: `/home/bim-dev/learning/system-design/content/sources.yaml`

## Tasks & Steps

1. Write full answers for each go-deeper item of core topics. Each answer names the problem, the main idea, one real system that uses it, and one trade-off.
2. Write the detail and deep layers for advanced topics.
3. Add two deep-level quiz questions per topic. Prefer "what breaks?" scenarios.
4. Link each deep answer to a paper or primary source when one exists.

## Verification

- `npm run check:content` passes.
- On the full-detail path, every go-deeper item has an answer (the check script reports empty `GoDeeper` items at deep level).
