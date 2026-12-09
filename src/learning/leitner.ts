import { addDays, type AnswerEntry, type Box } from './progress-types.ts';

/** Days until the next review for a question in box 1 to 5. */
export const BOX_INTERVALS = [1, 3, 7, 14, 30] as const;

/**
 * The next queue state after one answer. Returns undefined when the question
 * leaves (or never enters) the queue.
 * - Wrong: box 1, due after box 1's interval.
 * - Correct: one box up. Correct in box 5 leaves the queue.
 * - Correct on a question that is not queued: it stays out.
 */
export function applyAnswer(
  entry: AnswerEntry | undefined,
  correct: boolean,
  today: string,
): AnswerEntry | undefined {
  if (!correct) return { lastCorrect: false, box: 1, due: addDays(today, BOX_INTERVALS[0]) };
  if (!entry || entry.box === 5) return undefined;
  const box = (entry.box + 1) as Box;
  return { lastCorrect: true, box, due: addDays(today, BOX_INTERVALS[box - 1]) };
}

export function isDue(entry: AnswerEntry, today: string): boolean {
  return entry.due <= today;
}

export function dueIds(answers: Record<string, AnswerEntry>, today: string): string[] {
  return Object.entries(answers)
    .filter(([, entry]) => isDue(entry, today))
    .sort(([, a], [, b]) => a.due.localeCompare(b.due))
    .map(([id]) => id);
}
