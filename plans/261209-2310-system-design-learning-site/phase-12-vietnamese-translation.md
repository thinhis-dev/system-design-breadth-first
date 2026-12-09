---
phase: 12
title: "Vietnamese translation"
status: pending
priority: P3
effort: "4d"
dependencies: [9]
---

# Phase 12: Vietnamese translation

## Goal

Every topic and the whole UI are available in Vietnamese. Technical terms and phrasal verbs stay in English.

## Language rules

- Keep these in English: component names (load balancer, cache, message queue), technical phrasal verbs (scale out, fail over, fan out, spin up), protocol and algorithm names, and every keyword in the `Keywords` section.
- At the first use in a topic, a Vietnamese explanation can follow the English term in brackets.
- Translate the meaning, not word by word. Keep sentences short.
- Quiz ids and section names stay the same as in English.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/src/i18n/vi.ts`
- Create: `/home/bim-dev/learning/system-design/content/topics/*/*/vi.mdx`, `quiz.vi.yaml`
- Create: `/home/bim-dev/learning/system-design/content/case-studies/*/vi.mdx`, `quiz.vi.yaml`
- Modify: `/home/bim-dev/learning/system-design/src/components/layout/app-layout.tsx` (turn on the language switch)
- Modify: `/home/bim-dev/learning/system-design/docs/content-guide.md` (add the language rules and a term list)

## Tasks & Steps

1. Write a term list in the content guide: the English terms that stay in English, with a short Vietnamese explanation for each.
2. Translate the UI strings into `vi.ts`.
3. Translate topics in story order. Translate only the layers that exist in English.
4. Turn on the language switch.

## Verification

- `npm run check:content` passes, including the rule that `vi` quiz ids equal the `en` quiz ids.
- A topic without `vi.mdx` shows the English page with the "English only" note.
- The mentor reads five sample topics in Vietnamese and finds the terms consistent with the term list.
