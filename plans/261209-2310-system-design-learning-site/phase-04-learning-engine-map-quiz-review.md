---
phase: 4
title: "Learning engine: map, quiz, review"
status: completed
priority: P1
effort: "10h"
dependencies: [3]
---

# Phase 4: Learning engine: map, quiz, review

## Goal

The site shows the reader their gaps: a topic map with self-ratings, a diagnostic quiz before each topic, "you should also know" links, and a review queue for missed questions.

## Progress store

One versioned object in localStorage under the key `sd-progress`. A small React context with a reducer owns it. No state library.

```ts
type Rating = 'unknown' | 'heard' | 'explain' | 'design'; // never heard, heard of, can explain, can design with
type Progress = {
  version: 1;
  path: 'breadth' | 'detail' | 'deep';
  topics: Record<string, {
    rating?: Rating;
    opened?: string;            // ISO date of the first visit
    diagnostic?: { score: number; total: number; at: string };
  }>;
  answers: Record<string, {    // quiz question id
    lastCorrect: boolean;
    box: 1 | 2 | 3 | 4 | 5;     // Leitner box
    due: string;                // ISO date
  }>;
};
```

If the stored `version` is unknown or the JSON does not parse, the store starts empty and keeps the bad value under `sd-progress-backup`. A "Reset progress" button on the home page clears the store after a confirmation.

## Features

### Topic map (`/map`)

- A grid by stage, in story order. Each topic is a tile with its title, tier, and rating color.
- Four filters: all, gaps (unknown, heard, or no rating), failed diagnostic, and not opened.
- A counter per stage, for example "4 of 9 rated explain or better".
- Rating buttons on each tile and at the top of each topic page.
- The breadth path shows advanced topics with an "optional" mark.

### Diagnostic quiz (top of the topic page)

- It shows the topic's `diagnostic` questions for the current path levels.
- The reader can skip it.
- If all answers are correct, the page says "You likely know this. Skim the keywords and rate yourself" and collapses the body.
- If some answers are wrong, the page highlights the sections from each wrong question's `section` field.
- The result is stored in `topics[id].diagnostic`.

### Check quiz (end of the topic page)

- It shows the `check` questions for the current path levels, one at a time, with the `why` of every option after the answer.
- A wrong answer puts the question in box 1 of the review queue.

### Review queue (`/review`)

- A Leitner system. A question is due when its `due` date is today or earlier.
- Correct: the question moves up one box. Wrong: back to box 1.
- Box intervals in days: 1, 3, 7, 14, 30. A correct answer in box 5 removes the question from the queue.
- The header shows the number of due questions.

### "You should also know"

A pure function `alsoKnow(topicId, progress)` returns up to five topics in this order:

1. `related` topics with no rating or a rating of unknown or heard
2. prerequisites with a low rating
3. topics in the same stage that the reader has not opened

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/src/learning/progress-store.tsx`
- Create: `/home/bim-dev/learning/system-design/src/learning/leitner.ts`, `also-know.ts`, `gaps.ts`
- Create: `/home/bim-dev/learning/system-design/src/components/quiz/quiz-runner.tsx`, `question-card.tsx`, `diagnostic-quiz.tsx`, `check-quiz.tsx`
- Create: `/home/bim-dev/learning/system-design/src/components/map/topic-map.tsx`, `topic-tile.tsx`, `rating-buttons.tsx`
- Create: `/home/bim-dev/learning/system-design/src/pages/map-page.tsx`, `review-page.tsx`
- Create: `/home/bim-dev/learning/system-design/e2e/learning-flow.spec.ts`
- Modify: `/home/bim-dev/learning/system-design/src/pages/topic-page.tsx` (fill the slots from phase 3)

## Tasks & Steps

1. Write the store with load, save, version handling, and reset. Unit-test a corrupt value and an unknown version.
2. Write `leitner.ts`, `also-know.ts`, and `gaps.ts` as pure functions with unit tests. Pass the date in as an argument, so tests do not depend on the clock.
3. Build the quiz components. One `QuizRunner` serves the diagnostic quiz, the check quiz, and the review page.
4. Build the map page and the rating buttons.
5. Fill the topic page slots.
6. Write one Playwright test: pick the breadth path, open a topic, fail one diagnostic question, see the highlighted section, rate the topic, answer the check quiz wrong once, reload, and find the question on `/review`.

## Verification

- `npm run test` passes, including the store, Leitner, `alsoKnow`, and gaps tests.
- `npm run test:e2e` passes the learning flow test.
- The quiz works with the keyboard only.
