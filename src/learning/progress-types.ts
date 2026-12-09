import type { PathId } from './path.ts';

/** never heard, heard of, can explain, can design with */
export type Rating = 'unknown' | 'heard' | 'explain' | 'design';
export const RATINGS: Rating[] = ['unknown', 'heard', 'explain', 'design'];

export type Box = 1 | 2 | 3 | 4 | 5;
export type AnswerEntry = { lastCorrect: boolean; box: Box; due: string };

export type TopicProgress = {
  rating?: Rating;
  opened?: string;
  diagnostic?: { score: number; total: number; at: string };
};

export type Progress = {
  version: 1;
  path: PathId;
  topics: Record<string, TopicProgress>;
  /** The review queue, keyed by quiz question id. */
  answers: Record<string, AnswerEntry>;
};

export const emptyProgress = (): Progress => ({
  version: 1,
  path: 'breadth',
  topics: {},
  answers: {},
});

/** Local calendar date as YYYY-MM-DD. */
export function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}
