import { Link } from 'react-router';
import type { TopicMeta } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';
import { RATING_STYLE, RatingButtons } from './rating-buttons.tsx';

export function TopicTile({ topic }: { topic: TopicMeta }) {
  const { t } = useLocale();
  const { progress } = useProgress();
  const state = progress.topics[topic.id];
  const optional = progress.path === 'breadth' && topic.tier === 'advanced';
  return (
    <li
      data-topic-tile={topic.id}
      className={`flex flex-col gap-2 rounded-lg border-2 p-3 ${RATING_STYLE[state?.rating ?? 'none']} ${
        optional ? 'border-dashed' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <Link to={`/topic/${topic.id}`} className="link font-medium">
          {topic.title}
        </Link>
        <span className="shrink-0 text-xs text-slate-600">
          {optional ? t.tier.optional : t.tier[topic.tier]}
        </span>
      </div>
      <p className="text-xs text-slate-600">
        {t.rating[state?.rating ?? 'none']}
        {state?.diagnostic && ` · ${t.quiz.score(state.diagnostic.score, state.diagnostic.total)}`}
      </p>
      <RatingButtons topicId={topic.id} compact />
    </li>
  );
}
