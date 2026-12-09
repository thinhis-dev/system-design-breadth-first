import { Link } from 'react-router';
import { stages, topicsOfStage } from '../../content/load-content.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { countConfident, matchesFilter, type MapFilter } from '../../learning/gaps.ts';
import { useProgress } from '../../learning/progress-store.tsx';
import { TopicTile } from './topic-tile.tsx';

/** A grid of every topic, by stage in story order. */
export function TopicMap({ filter }: { filter: MapFilter }) {
  const { t } = useLocale();
  const { progress } = useProgress();
  let shown = 0;
  const sections = stages.map((stage) => {
    const all = topicsOfStage(stage.id);
    if (all.length === 0) return null;
    const visible = all.filter((topic) => matchesFilter(topic.id, filter, progress));
    shown += visible.length;
    return (
      <section key={stage.id} aria-labelledby={`map-${stage.id}`} className="mb-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id={`map-${stage.id}`} className="text-lg font-semibold">
            <Link to={`/stage/${stage.id}`} className="link">
              {stage.short} {stage.title}
            </Link>
          </h2>
          <span className="text-sm text-slate-600">
            {t.map.counter(
              countConfident(
                all.map((x) => x.id),
                progress,
              ),
              all.length,
            )}
          </span>
        </div>
        {visible.length > 0 && (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((topic) => (
              <TopicTile key={topic.id} topic={topic} />
            ))}
          </ul>
        )}
      </section>
    );
  });
  return (
    <div>
      {sections}
      {shown === 0 && <p className="text-slate-600">{t.map.empty}</p>}
    </div>
  );
}
