import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';
import { RATINGS, type Rating } from '../../learning/progress-types.ts';

export const RATING_STYLE: Record<Rating | 'none', string> = {
  none: 'bg-white border-slate-300',
  unknown: 'bg-rose-100 border-rose-400',
  heard: 'bg-amber-100 border-amber-400',
  explain: 'bg-sky-100 border-sky-500',
  design: 'bg-emerald-100 border-emerald-500',
};

/** A small status dot per rating, for lists such as the side nav. */
export const RATING_DOT: Record<Rating | 'none', string> = {
  none: 'border border-slate-300',
  unknown: 'bg-rose-400',
  heard: 'bg-amber-400',
  explain: 'bg-sky-400',
  design: 'bg-emerald-400',
};

/** Four self-rating buttons for one topic. */
export function RatingButtons({
  topicId,
  compact = false,
}: {
  topicId: string;
  compact?: boolean;
}) {
  const { t } = useLocale();
  const { progress, dispatch } = useProgress();
  const current = progress.topics[topicId]?.rating;
  return (
    <div role="group" aria-label={t.rating.label} className="flex flex-wrap gap-1">
      {RATINGS.map((rating) => (
        <button
          key={rating}
          type="button"
          aria-pressed={current === rating}
          title={t.rating[rating]}
          onClick={() => dispatch({ type: 'rate', topicId, rating })}
          className={`rounded border px-2 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-indigo-600 ${
            current === rating
              ? `${RATING_STYLE[rating]} font-semibold`
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          {compact ? t.rating.short[rating] : t.rating[rating]}
        </button>
      ))}
    </div>
  );
}
