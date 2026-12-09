import { Link, useParams } from 'react-router';
import { TopicTile } from '../components/map/topic-tile.tsx';
import { stages, topicsOfStage } from '../content/load-content.ts';
import type { TopicMeta } from '../content/schema.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { NotFoundPage } from './not-found-page.tsx';

export function StagePage() {
  const { stageId } = useParams();
  const { t } = useLocale();
  const index = stages.findIndex((s) => s.id === stageId);
  if (index < 0) return <NotFoundPage />;
  const stage = stages[index];
  const stageTopics = topicsOfStage(stage.id);
  const groups: { title: string | null; topics: TopicMeta[] }[] = stage.groups
    ? stage.groups.map((g) => ({
        title: g.title,
        topics: stageTopics.filter((x) => x.order >= g.from && x.order <= g.to),
      }))
    : [{ title: null, topics: stageTopics }];
  const [previous, next] = [stages[index - 1], stages[index + 1]];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-indigo-700">{stage.short}</p>
        <h1 className="text-3xl font-bold">{stage.title}</h1>
        <blockquote className="border-l-4 border-amber-400 bg-amber-50 p-3 text-lg">
          <span className="sr-only">{t.stage.symptom}: </span>“{stage.symptom}”
        </blockquote>
      </header>
      {groups.map((group) => (
        <section key={group.title ?? 'all'} aria-label={group.title ?? t.stage.topics}>
          <h2 className="mb-2 text-xl font-semibold">{group.title ?? t.stage.topics}</h2>
          <ol className="grid gap-2 sm:grid-cols-2">
            {group.topics.map((topic) => (
              <TopicTile key={topic.id} topic={topic} />
            ))}
          </ol>
        </section>
      ))}
      <nav
        aria-label="Stage order"
        className="flex justify-between border-t border-slate-200 pt-4 text-sm"
      >
        {previous ? (
          <Link to={`/stage/${previous.id}`} className="link">
            ← {previous.short} {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/stage/${next.id}`} className="link">
            {next.short} {next.title} →
          </Link>
        )}
      </nav>
    </div>
  );
}
