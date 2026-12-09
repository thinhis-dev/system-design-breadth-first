import { beforeEach, describe, expect, it } from 'vitest';
import { alsoKnow } from './also-know.ts';
import { countConfident, matchesFilter } from './gaps.ts';
import { applyAnswer, dueIds } from './leitner.ts';
import { BACKUP_KEY, STORAGE_KEY, loadProgress, progressReducer } from './progress-store.tsx';
import { addDays, emptyProgress, type Progress } from './progress-types.ts';

const TODAY = '2026-12-09';

describe('progress store', () => {
  beforeEach(() => localStorage.clear());

  it('starts empty when nothing is stored', () => {
    expect(loadProgress(localStorage)).toEqual(emptyProgress());
  });

  it('keeps a corrupt value as a backup and starts empty', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress(localStorage)).toEqual(emptyProgress());
    expect(localStorage.getItem(BACKUP_KEY)).toBe('{not json');
  });

  it('keeps an unknown version as a backup and starts empty', () => {
    const v2 = JSON.stringify({ version: 2, path: 'breadth', topics: {}, answers: {} });
    localStorage.setItem(STORAGE_KEY, v2);
    expect(loadProgress(localStorage)).toEqual(emptyProgress());
    expect(localStorage.getItem(BACKUP_KEY)).toBe(v2);
  });

  it('loads a valid value', () => {
    const stored: Progress = {
      ...emptyProgress(),
      path: 'deep',
      topics: { dns: { rating: 'heard' } },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    expect(loadProgress(localStorage)).toEqual(stored);
  });

  it('records the first visit only once and resets', () => {
    let state = progressReducer(emptyProgress(), { type: 'open', topicId: 'dns', today: TODAY });
    state = progressReducer(state, { type: 'open', topicId: 'dns', today: '2027-01-01' });
    expect(state.topics.dns.opened).toBe(TODAY);
    expect(progressReducer(state, { type: 'reset' })).toEqual(emptyProgress());
  });
});

describe('leitner', () => {
  it('puts a wrong answer in box 1, due tomorrow', () => {
    expect(applyAnswer(undefined, false, TODAY)).toEqual({
      lastCorrect: false,
      box: 1,
      due: '2026-12-10',
    });
  });

  it('moves a correct answer up one box with that box interval', () => {
    expect(applyAnswer({ lastCorrect: false, box: 1, due: TODAY }, true, TODAY)).toEqual({
      lastCorrect: true,
      box: 2,
      due: addDays(TODAY, 3),
    });
    expect(applyAnswer({ lastCorrect: true, box: 4, due: TODAY }, true, TODAY)?.due).toBe(
      addDays(TODAY, 30),
    );
  });

  it('sends a wrong answer in a high box back to box 1', () => {
    expect(applyAnswer({ lastCorrect: true, box: 4, due: TODAY }, false, TODAY)?.box).toBe(1);
  });

  it('removes a question answered right in box 5, and never queues a first right answer', () => {
    expect(applyAnswer({ lastCorrect: true, box: 5, due: TODAY }, true, TODAY)).toBeUndefined();
    expect(applyAnswer(undefined, true, TODAY)).toBeUndefined();
  });

  it('lists due questions, oldest first', () => {
    const answers = {
      a: { lastCorrect: false, box: 1 as const, due: '2026-12-09' },
      b: { lastCorrect: false, box: 1 as const, due: '2026-12-01' },
      c: { lastCorrect: false, box: 1 as const, due: '2026-12-10' },
    };
    expect(dueIds(answers, TODAY)).toEqual(['b', 'a']);
  });

  it('crosses month ends', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });
});

const topics = [
  { id: 'lb', stage: 's4', prerequisites: ['scale'], related: ['proxy', 'gateway', 'hashing'] },
  { id: 'proxy', stage: 's4', prerequisites: [], related: [] },
  { id: 'gateway', stage: 's4', prerequisites: [], related: [] },
  { id: 'hashing', stage: 's4', prerequisites: [], related: [] },
  { id: 'failover', stage: 's4', prerequisites: [], related: [] },
  { id: 'scale', stage: 's3', prerequisites: [], related: [] },
  { id: 'stateless', stage: 's3', prerequisites: [], related: [] },
];

describe('alsoKnow', () => {
  it('orders related gaps, then weak prerequisites, then unopened stage topics', () => {
    const progress: Progress = {
      ...emptyProgress(),
      topics: { gateway: { rating: 'design', opened: TODAY }, scale: { rating: 'heard' } },
    };
    expect(alsoKnow('lb', progress, topics)).toEqual(['proxy', 'hashing', 'scale', 'failover']);
  });

  it('returns at most five topics and never the topic itself', () => {
    const many = [
      { id: 'x', stage: 's', prerequisites: [], related: ['a', 'b', 'c', 'd', 'e', 'f', 'x'] },
      ...['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({
        id,
        stage: 's',
        prerequisites: [],
        related: [],
      })),
    ];
    const result = alsoKnow('x', emptyProgress(), many);
    expect(result).toHaveLength(5);
    expect(result).not.toContain('x');
  });
});

describe('gaps', () => {
  const progress: Progress = {
    ...emptyProgress(),
    topics: {
      a: { rating: 'explain', opened: TODAY, diagnostic: { score: 1, total: 2, at: TODAY } },
      b: { rating: 'heard' },
      c: { rating: 'design', diagnostic: { score: 2, total: 2, at: TODAY } },
    },
  };

  it('filters gaps, failed diagnostics and unopened topics', () => {
    const ids = ['a', 'b', 'c', 'd'];
    expect(ids.filter((id) => matchesFilter(id, 'gaps', progress))).toEqual(['b', 'd']);
    expect(ids.filter((id) => matchesFilter(id, 'failed', progress))).toEqual(['a']);
    expect(ids.filter((id) => matchesFilter(id, 'unopened', progress))).toEqual(['b', 'c', 'd']);
    expect(countConfident(ids, progress)).toBe(2);
  });
});
