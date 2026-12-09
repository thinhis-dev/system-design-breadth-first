import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import { applyAnswer } from './leitner.ts';
import type { PathId } from './path.ts';
import { emptyProgress, type Progress, type Rating } from './progress-types.ts';

export const STORAGE_KEY = 'sd-progress';
export const BACKUP_KEY = 'sd-progress-backup';

export type ProgressAction =
  | { type: 'setPath'; path: PathId }
  | { type: 'rate'; topicId: string; rating: Rating }
  | { type: 'open'; topicId: string; today: string }
  | { type: 'diagnostic'; topicId: string; score: number; total: number; today: string }
  | { type: 'answer'; questionId: string; correct: boolean; today: string }
  | { type: 'reset' };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Reads the stored progress. A corrupt or unknown value is kept under the backup key. */
export function loadProgress(storage: Storage): Progress {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return emptyProgress();
  try {
    const data: unknown = JSON.parse(raw);
    if (
      isRecord(data) &&
      data.version === 1 &&
      ['breadth', 'detail', 'deep'].includes(data.path as string) &&
      isRecord(data.topics) &&
      isRecord(data.answers)
    ) {
      return data as Progress;
    }
  } catch {
    // fall through to the backup
  }
  storage.setItem(BACKUP_KEY, raw);
  return emptyProgress();
}

export function progressReducer(state: Progress, action: ProgressAction): Progress {
  const withTopic = (id: string, patch: Progress['topics'][string]): Progress => ({
    ...state,
    topics: { ...state.topics, [id]: { ...state.topics[id], ...patch } },
  });
  switch (action.type) {
    case 'setPath':
      return { ...state, path: action.path };
    case 'rate':
      return withTopic(action.topicId, { rating: action.rating });
    case 'open':
      return state.topics[action.topicId]?.opened
        ? state
        : withTopic(action.topicId, { opened: action.today });
    case 'diagnostic':
      return withTopic(action.topicId, {
        diagnostic: { score: action.score, total: action.total, at: action.today },
      });
    case 'answer': {
      const next = applyAnswer(state.answers[action.questionId], action.correct, action.today);
      const answers = { ...state.answers };
      if (next) answers[action.questionId] = next;
      else delete answers[action.questionId];
      return { ...state, answers };
    }
    case 'reset':
      return emptyProgress();
  }
}

type Store = { progress: Progress; dispatch: (action: ProgressAction) => void };
const ProgressContext = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, dispatch] = useReducer(progressReducer, undefined, () =>
    loadProgress(localStorage),
  );
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }, [progress]);
  return <ProgressContext value={{ progress, dispatch }}>{children}</ProgressContext>;
}

export function useProgress(): Store {
  const store = useContext(ProgressContext);
  if (!store) throw new Error('useProgress needs a ProgressProvider');
  return store;
}
