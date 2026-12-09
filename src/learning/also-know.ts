import { isGap } from './gaps.ts';
import type { Progress } from './progress-types.ts';

type TopicRef = { id: string; stage: string; prerequisites: string[]; related: string[] };

export const ALSO_KNOW_LIMIT = 5;

/**
 * "You should also know": up to five topics, in this order:
 * 1. related topics with no rating, or rated unknown or heard
 * 2. prerequisites with a low rating
 * 3. topics in the same stage that the reader has not opened
 */
export function alsoKnow(topicId: string, progress: Progress, topics: TopicRef[]): string[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const topic = byId.get(topicId);
  if (!topic) return [];
  const ratingOf = (id: string) => progress.topics[id]?.rating;

  const candidates = [
    ...topic.related.filter((id) => isGap(ratingOf(id))),
    ...topic.prerequisites.filter((id) => isGap(ratingOf(id))),
    ...topics
      .filter((t) => t.stage === topic.stage && !progress.topics[t.id]?.opened)
      .map((t) => t.id),
  ];
  return [...new Set(candidates)]
    .filter((id) => id !== topicId && byId.has(id))
    .slice(0, ALSO_KNOW_LIMIT);
}
