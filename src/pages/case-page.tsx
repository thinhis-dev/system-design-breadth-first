import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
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
    <article className="mx-auto max-w-3xl space-y-5" data-case={kase.id}>
      <header className="space-y-2">
        <p className="text-sm">
          <Link to="/cases" className="link">
            {t.cases.title}
          </Link>
          {kase.id === CAPSTONE_ID && (
            <span className="ml-2 text-indigo-700">{t.cases.capstone}</span>
          )}
        </p>
        <h1 className="text-2xl font-bold sm:text-3xl">{kase.title}</h1>
        <p className="text-slate-700">{kase.summary}</p>
        <p className="text-sm">
          <span className="text-slate-600">{t.cases.uses}: </span>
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
          <div className="mdx space-y-4">
            <doc.Body components={mdxComponents} />
          </div>
          <CheckQuiz questions={doc.questions.filter((q) => layers.includes(q.level))} />
        </TopicViewContext>
      )}
      <nav
        aria-label="Case study order"
        className="flex justify-between gap-4 border-t border-slate-200 pt-4 text-sm"
      >
        {previous ? (
          <Link to={`/case/${previous.id}`} className="link">
            ← {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/case/${next.id}`} className="link text-right">
            {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
