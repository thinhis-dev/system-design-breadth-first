import { useEffect } from 'react';
import { Link } from 'react-router';
import { PathPicker } from '../components/layout/path-picker.tsx';
import {
  CAPSTONE_ID,
  caseById,
  cases,
  stages,
  topicById,
  topics,
} from '../content/load-content.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { countConfident } from '../learning/gaps.ts';
import { dueIds } from '../learning/leitner.ts';
import { useProgress } from '../learning/progress-store.tsx';
import { isoDate } from '../learning/progress-types.ts';

export function HomePage() {
  const { t } = useLocale();
  const { progress, dispatch } = useProgress();

  useEffect(() => {
    document.title = t.siteTitle;
  }, [t.siteTitle]);

  // "Continue": the most recently opened topic; ties go to the later one in story order.
  const lastOpened = topics
    .filter((topic) => progress.topics[topic.id]?.opened)
    .reduce<string | null>((best, topic) => {
      const opened = progress.topics[topic.id].opened!;
      return !best || opened >= progress.topics[best].opened! ? topic.id : best;
    }, null);
  const continueTopic = lastOpened ? topicById.get(lastOpened) : topics[0];
  const capstone = caseById.get(CAPSTONE_ID) ?? cases[0];
  const rated = Object.values(progress.topics).filter((p) => p.rating).length;
  const due = dueIds(progress.answers, isoDate(new Date())).length;

  const reset = () => {
    if (window.confirm(t.home.resetConfirm)) dispatch({ type: 'reset' });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">{t.siteTitle}</h1>
        <p className="text-lg text-slate-700">{t.home.lead}</p>
      </section>

      <section
        aria-labelledby="pick-path"
        className="space-y-3 rounded-lg border border-indigo-200 bg-white p-5"
      >
        <h2 id="pick-path" className="text-xl font-semibold">
          {t.home.pickPath}
        </h2>
        <PathPicker
          value={progress.path}
          onChange={(path) => dispatch({ type: 'setPath', path })}
          showHints
        />
        <div className="flex flex-wrap gap-2 pt-2">
          {continueTopic && (
            <Link to={`/topic/${continueTopic.id}`} className="btn btn-primary">
              {lastOpened ? t.home.continue : t.home.start}: {continueTopic.title}
            </Link>
          )}
          {capstone && (
            <Link to={`/case/${capstone.id}`} className="btn">
              {t.home.overview}
            </Link>
          )}
        </div>
        {capstone && <p className="text-sm text-slate-600">{t.home.overviewText}</p>}
      </section>

      <section aria-labelledby="how" className="space-y-2">
        <h2 id="how" className="text-xl font-semibold">
          {t.home.howTitle}
        </h2>
        <ol className="list-decimal space-y-1 pl-5 text-slate-700">
          {t.home.how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="stages" className="space-y-2">
        <h2 id="stages" className="text-xl font-semibold">
          {t.nav.stages}
        </h2>
        <ol className="space-y-2">
          {stages.map((stage) => {
            const ids = topics.filter((x) => x.stage === stage.id).map((x) => x.id);
            return (
              <li key={stage.id} className="rounded-lg border border-slate-200 bg-white p-3">
                <Link to={`/stage/${stage.id}`} className="link font-medium">
                  {stage.short} {stage.title}
                </Link>
                <p className="text-sm text-slate-600">“{stage.symptom}”</p>
                {ids.length > 0 && (
                  <p className="text-xs text-slate-500">
                    {t.map.counter(countConfident(ids, progress), ids.length)}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section
        aria-labelledby="progress"
        className="space-y-2 rounded-lg border border-slate-200 bg-white p-5"
      >
        <h2 id="progress" className="text-xl font-semibold">
          {t.home.progressTitle}
        </h2>
        <p className="text-slate-700">
          {t.home.rated(rated, topics.length)} ·{' '}
          <Link to="/review" className="link">
            {t.review.due(due)}
          </Link>
        </p>
        <p className="text-sm text-slate-500">{t.home.storedLocally}</p>
        <button type="button" className="btn btn-danger" onClick={reset}>
          {t.home.reset}
        </button>
      </section>
    </div>
  );
}
