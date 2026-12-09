import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { RatingButtons } from '../components/map/rating-buttons.tsx';
import { PathPicker } from '../components/layout/path-picker.tsx';
import { CheckQuiz } from '../components/quiz/check-quiz.tsx';
import { DiagnosticQuiz } from '../components/quiz/diagnostic-quiz.tsx';
import { TopicViewContext } from '../components/sections/topic-view-context.tsx';
import { useContentDoc } from '../components/use-content-doc.ts';
import { casesUsing, stages, topicById, topics } from '../content/load-content.ts';
import type { TopicMeta } from '../content/schema.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { alsoKnow } from '../learning/also-know.ts';
import { visibleLayers, type PathId } from '../learning/path.ts';
import { useProgress } from '../learning/progress-store.tsx';
import { isoDate } from '../learning/progress-types.ts';
import { mdxComponents } from '../mdx-components.tsx';
import { NotFoundPage } from './not-found-page.tsx';

export function TopicPage() {
  const { id = '' } = useParams();
  const topic = topicById.get(id);
  if (!topic) return <NotFoundPage />;
  return <TopicView key={id} topic={topic} />;
}

const KEYWORDS_ONLY = new Set(['keywords']);

function TopicView({ topic }: { topic: TopicMeta }) {
  const { t, locale } = useLocale();
  const { progress, dispatch } = useProgress();
  const doc = useContentDoc('topic', topic.id, locale);
  const [localPath, setLocalPath] = useState<PathId | null>(null);
  const [showOptional, setShowOptional] = useState(false);
  const [highlight, setHighlight] = useState<ReadonlySet<string>>(new Set());
  const [collapsed, setCollapsed] = useState(false);

  const path = localPath ?? progress.path;
  const { layers, optional } = visibleLayers(path, topic.tier, showOptional);
  const stage = stages.find((s) => s.id === topic.stage);
  const index = topics.indexOf(topic);
  const [previous, next] = [topics[index - 1], topics[index + 1]];
  const usedIn = casesUsing(topic.id);
  const also = useMemo(() => alsoKnow(topic.id, progress, topics), [topic.id, progress]);

  useEffect(() => {
    dispatch({ type: 'open', topicId: topic.id, today: isoDate(new Date()) });
  }, [dispatch, topic.id]);
  useEffect(() => {
    document.title = `${topic.title} · ${t.siteTitle}`;
  }, [topic.title, t.siteTitle]);

  const questions = doc?.questions.filter((q) => layers.includes(q.level)) ?? [];
  const view = {
    layers,
    highlight,
    sourceIds: topic.sources,
    only: collapsed ? KEYWORDS_ONLY : null,
  };

  return (
    <article className="mx-auto max-w-3xl space-y-5" data-topic={topic.id}>
      <header className="space-y-3">
        <p className="text-sm text-slate-600">
          {stage && (
            <Link to={`/stage/${stage.id}`} className="link">
              {stage.short} {stage.title}
            </Link>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold sm:text-3xl">{topic.title}</h1>
          <span
            className={`rounded px-2 py-0.5 text-xs font-medium ${topic.tier === 'core' ? 'bg-slate-200' : 'bg-violet-100 text-violet-900'}`}
          >
            {optional ? `${t.tier.advanced} · ${t.tier.optional}` : t.tier[topic.tier]}
          </span>
        </div>
        <p className="text-slate-700">{topic.summary}</p>
        {topic.prerequisites.length > 0 && (
          <p className="text-sm">
            <span className="text-slate-600">{t.topic.prerequisites}: </span>
            {topic.prerequisites.map((pid, i) => {
              const pre = topicById.get(pid);
              return (
                <span key={pid}>
                  {i > 0 && ', '}
                  <Link to={`/topic/${pid}`} className="link">
                    {pre?.title ?? pid}
                  </Link>
                  {pre?.tier === 'advanced' && (
                    <span className="text-slate-500"> ({t.topic.recommended})</span>
                  )}
                </span>
              );
            })}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3">
          <div>
            <p className="mb-1 text-xs text-slate-600">{t.rating.label}</p>
            <RatingButtons topicId={topic.id} />
          </div>
          <div>
            <p className="mb-1 text-xs text-slate-600">{t.path.thisTopic}</p>
            <PathPicker value={path} onChange={setLocalPath} label={t.path.thisTopic} />
          </div>
        </div>
      </header>

      {optional && !showOptional ? (
        <div className="rounded-lg border border-dashed border-violet-300 bg-violet-50 p-4">
          <p className="mb-3">{t.topic.optionalNote}</p>
          <button type="button" className="btn btn-primary" onClick={() => setShowOptional(true)}>
            {t.topic.showAnyway}
          </button>
        </div>
      ) : !doc ? (
        <p className="text-slate-500">{t.topic.loading}</p>
      ) : (
        <TopicViewContext value={view}>
          {doc.bodyLocale !== locale && <p className="text-sm text-slate-500">{t.englishOnly}</p>}
          <DiagnosticQuiz
            topicId={topic.id}
            questions={questions.filter((q) => q.kind === 'diagnostic')}
            onResult={({ allCorrect, sections }) => {
              setCollapsed(allCorrect);
              setHighlight(new Set(sections));
            }}
          />
          {collapsed && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4" role="status">
              <p className="mb-2 font-medium">{t.topic.knowThis}</p>
              <button type="button" className="btn" onClick={() => setCollapsed(false)}>
                {t.topic.expandBody}
              </button>
            </div>
          )}
          {highlight.size > 0 && (
            <p className="text-sm font-medium text-rose-700">{t.topic.reread}</p>
          )}
          <div className="mdx space-y-4">
            <doc.Body components={mdxComponents} />
          </div>
          {!collapsed && <CheckQuiz questions={questions.filter((q) => q.kind === 'check')} />}
        </TopicViewContext>
      )}

      {(also.length > 0 || usedIn.length > 0) && (
        <aside className="grid gap-4 sm:grid-cols-2">
          {also.length > 0 && (
            <section
              aria-labelledby="also-know"
              className="rounded-lg border border-slate-200 bg-white p-4"
              data-also-know
            >
              <h2 id="also-know" className="mb-2 font-semibold">
                {t.topic.alsoKnow}
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                {also.map((aid) => (
                  <li key={aid}>
                    <Link to={`/topic/${aid}`} className="link">
                      {topicById.get(aid)?.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {usedIn.length > 0 && (
            <section
              aria-labelledby="used-in"
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <h2 id="used-in" className="mb-2 font-semibold">
                {t.topic.usedIn}
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                {usedIn.map((c) => (
                  <li key={c.id}>
                    <Link to={`/case/${c.id}`} className="link">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      )}

      <nav
        aria-label="Topic order"
        className="flex justify-between gap-4 border-t border-slate-200 pt-4 text-sm"
      >
        {previous ? (
          <Link to={`/topic/${previous.id}`} className="link" rel="prev">
            ← {t.topic.previous}: {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/topic/${next.id}`} className="link text-right" rel="next">
            {t.topic.next}: {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
