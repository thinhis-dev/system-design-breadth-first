import type { Progress, Rating } from './progress-types.ts';

export type MapFilter = 'all' | 'gaps' | 'failed' | 'unopened';
export const MAP_FILTERS: MapFilter[] = ['all', 'gaps', 'failed', 'unopened'];

/** No rating, "never heard", or "heard of". */
export function isGap(rating: Rating | undefined): boolean {
  return rating === undefined || rating === 'unknown' || rating === 'heard';
}

export function matchesFilter(topicId: string, filter: MapFilter, progress: Progress): boolean {
  const topic = progress.topics[topicId];
  switch (filter) {
    case 'all':
      return true;
    case 'gaps':
      return isGap(topic?.rating);
    case 'failed':
      return !!topic?.diagnostic && topic.diagnostic.score < topic.diagnostic.total;
    case 'unopened':
      return !topic?.opened;
  }
}

/** How many of the topics the reader rated "can explain" or better. */
export function countConfident(topicIds: string[], progress: Progress): number {
  return topicIds.filter((id) => {
    const rating = progress.topics[id]?.rating;
    return rating === 'explain' || rating === 'design';
  }).length;
}
