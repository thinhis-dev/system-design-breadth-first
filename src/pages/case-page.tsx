import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { PrevNext } from '../components/layout/prev-next.tsx';
import { ReadingLayout } from '../components/layout/reading-layout.tsx';
import { CheckQuiz } from '../components/quiz/check-quiz.tsx';
import { TopicViewContext } from '../components/sections/topic-view-context.tsx';
import { useContentDoc } from '../components/use-content-doc.ts';
import { CAPSTONE_ID, caseById, cases, topicById } from '../content/load-content.ts';
import type { CaseMeta } from '../content/schema.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { visibleLayers } from '../learning/path.ts';
import { useProgress } from '../learning/progress-store.tsx';
import { mdxComponents } from '../mdx-components.tsx';
import { NotFoundPage } from './not-found-page.tsx';

export function CasePage() {
  const { id = '' } = useParams();
  const kase = caseById.get(id);
  if (!kase) return <NotFoundPage />;
  return <CaseView key={id} kase={kase} />;
}

const NO_HIGHLIGHT = new Set<string>();

function CaseView({ kase }: { kase: CaseMeta }) {
  const { t, locale } = useLocale();
  const { progress } = useProgress();
  const doc = useContentDoc('case', kase.id, locale);
  // Case studies follow the path like core topics.
  const { layers } = visibleLayers(progress.path, 'core');
  const index = cases.indexOf(kase);
  const [previous, next] = [cases[index - 1], cases[index + 1]];

  useEffect(() => {
    document.title = `${kase.title} · ${t.siteTitle}`;
  }, [kase.title, t.siteTitle]);

  return (
    <ReadingLayout>
      <article className="reading" data-case={kase.id}>
        <header className="mb-10 border-b border-slate-200 pb-8">
          <p className="mb-4 flex flex-wrap items-center gap-2 font-sans text-sm">
            <Link to="/cases" className="font-medium text-indigo-700 hover:underline">
              {t.cases.title}
            </Link>
            {kase.id === CAPSTONE_ID && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-900">
                {t.cases.capstone}
              </span>
            )}
          </p>
          <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">{kase.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 sm:text-xl">{kase.summary}</p>
          <p className="mt-6 font-sans text-sm">
            <span className="text-slate-500">{t.cases.uses}: </span>
            {kase.uses.map((tid, i) => (
              <span key={tid}>
                {i > 0 && ', '}
                <Link to={`/topic/${tid}`} className="link">
                  {topicById.get(tid)?.title ?? tid}
                </Link>
              </span>
            ))}
          </p>
        </header>
        {!doc ? (
          <p className="text-slate-500">{t.topic.loading}</p>
        ) : (
          <TopicViewContext
            value={{ layers, highlight: NO_HIGHLIGHT, sourceIds: kase.sources, only: null }}
          >
            {doc.bodyLocale !== locale && <p className="text-sm text-slate-500">{t.englishOnly}</p>}
            <div className="mdx">
              <doc.Body components={mdxComponents} />
            </div>
            <CheckQuiz questions={doc.questions.filter((q) => layers.includes(q.level))} />
          </TopicViewContext>
        )}
        <PrevNext
          label="Case study order"
          previous={previous && { to: `/case/${previous.id}`, title: previous.title }}
          next={next && { to: `/case/${next.id}`, title: next.title }}
        />
      </article>
    </ReadingLayout>
  );
}
