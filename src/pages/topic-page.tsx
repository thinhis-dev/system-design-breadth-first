import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { RatingButtons } from '../components/map/rating-buttons.tsx';
import { PathPicker } from '../components/layout/path-picker.tsx';
import { PrevNext } from '../components/layout/prev-next.tsx';
import { ReadingLayout } from '../components/layout/reading-layout.tsx';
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
    <ReadingLayout>
      <article className="reading" data-topic={topic.id}>
        <header className="mb-10 border-b border-slate-200 pb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2 font-sans text-sm">
            {stage && (
              <Link
                to={`/stage/${stage.id}`}
                className="font-medium text-indigo-700 hover:underline"
              >
                {stage.short} · {stage.title}
              </Link>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${topic.tier === 'core' ? 'bg-slate-100 text-slate-700' : 'bg-violet-100 text-violet-900'}`}
            >
              {optional ? `${t.tier.advanced} · ${t.tier.optional}` : t.tier[topic.tier]}
            </span>
          </div>
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{topic.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 sm:text-xl">{topic.summary}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-sans text-sm">
            {topic.prerequisites.length > 0 ? (
              <p>
                <span className="text-slate-500">{t.topic.prerequisites}: </span>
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
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <span className="text-slate-500">{t.topic.depth}</span>
              <PathPicker value={path} onChange={setLocalPath} label={t.path.thisTopic} />
            </div>
          </div>
        </header>

        {optional && !showOptional ? (
          <div className="rounded-xl border border-dashed border-violet-300 bg-violet-50 p-5 font-sans text-base">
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
              <div
                className="my-8 rounded-xl border border-emerald-300 bg-emerald-50 p-5 font-sans text-base"
                role="status"
              >
                <p className="mb-2 font-medium">{t.topic.knowThis}</p>
                <button type="button" className="btn" onClick={() => setCollapsed(false)}>
                  {t.topic.expandBody}
                </button>
              </div>
            )}
            {highlight.size > 0 && (
              <p className="my-6 font-sans text-sm font-medium text-rose-700">{t.topic.reread}</p>
            )}
            <div className="mdx">
              <doc.Body components={mdxComponents} />
            </div>
            {!collapsed && <CheckQuiz questions={questions.filter((q) => q.kind === 'check')} />}
          </TopicViewContext>
        )}

        <section
          aria-labelledby="rate-title"
          data-toc={t.toc.rate}
          className="card my-10 p-5 font-sans text-base leading-normal"
        >
          <h2 id="rate-title" tabIndex={-1} className="text-lg font-semibold focus:outline-none">
            {t.rating.label}
          </h2>
          <p className="mt-1 mb-3 text-sm text-slate-600">{t.topic.rateText}</p>
          <RatingButtons topicId={topic.id} />
        </section>

        {(also.length > 0 || usedIn.length > 0) && (
          <aside className="my-10 grid gap-4 font-sans text-base sm:grid-cols-2">
            {also.length > 0 && (
              <LinkList id="also-know" title={t.topic.alsoKnow}>
                {also.map((aid) => (
                  <li key={aid}>
                    <Link to={`/topic/${aid}`} className="link">
                      {topicById.get(aid)?.title}
                    </Link>
                  </li>
                ))}
              </LinkList>
            )}
            {usedIn.length > 0 && (
              <LinkList id="used-in" title={t.topic.usedIn}>
                {usedIn.map((c) => (
                  <li key={c.id}>
                    <Link to={`/case/${c.id}`} className="link">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </LinkList>
            )}
          </aside>
        )}

        <PrevNext
          label="Topic order"
          previous={previous && { to: `/topic/${previous.id}`, title: previous.title }}
          next={next && { to: `/topic/${next.id}`, title: next.title }}
        />
      </article>
    </ReadingLayout>
  );
}

function LinkList({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="card p-5" data-link-list={id}>
      <h2 id={id} className="mb-2 font-semibold">
        {title}
      </h2>
      <ul className="list-disc space-y-1 pl-5 marker:text-slate-400">{children}</ul>
    </section>
  );
}
