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
import { Icon } from '../ui/icons.tsx';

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
    <div className="mx-auto max-w-4xl space-y-16 pb-8">
      <section className="pt-4 sm:pt-10">
        <p className="eyebrow mb-3 text-indigo-700">
          {lastOpened ? t.home.welcomeBack : t.home.eyebrow}
        </p>
        <h1 className="font-serif text-4xl leading-tight font-semibold text-slate-950 sm:text-6xl">
          {t.siteTitle}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
          {t.home.lead}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {continueTopic && (
            <Link
              to={`/topic/${continueTopic.id}`}
              className="btn btn-primary px-5 py-2.5 text-base"
            >
              {lastOpened ? t.home.continue : t.home.start}: {continueTopic.title}
              <Icon name="arrowRight" />
            </Link>
          )}
          {capstone && (
            <Link to={`/case/${capstone.id}`} className="btn px-5 py-2.5 text-base">
              {t.home.overview}
            </Link>
          )}
          {due > 0 && (
            <Link to="/review" className="link text-sm">
              {t.nav.review}: {t.review.due(due)}
            </Link>
          )}
        </div>
        {capstone && <p className="mt-3 text-sm text-slate-500">{t.home.overviewText}</p>}
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-5 font-serif text-2xl font-semibold">
          {t.home.howTitle}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {t.home.how.map((step, i) => (
            <li key={step.title} className="card p-5">
              <span className="mb-3 grid size-8 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-800">
                {i + 1}
              </span>
              <h3 className="font-semibold text-slate-950">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="pick-path">
        <h2 id="pick-path" className="font-serif text-2xl font-semibold">
          {t.home.pickPath}
        </h2>
        <p className="mt-1 mb-5 text-slate-600">{t.home.pickPathText}</p>
        <PathPicker
          value={progress.path}
          onChange={(path) => dispatch({ type: 'setPath', path })}
          cards
        />
      </section>

      <section aria-labelledby="stages">
        <h2 id="stages" className="mb-5 font-serif text-2xl font-semibold">
          {t.home.roadmap}
        </h2>
        <ol className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[1.1rem] before:w-px before:bg-slate-200">
          {stages.map((stage, i) => {
            const ids = topics.filter((x) => x.stage === stage.id).map((x) => x.id);
            const confident = countConfident(ids, progress);
            return (
              <li key={stage.id} className="relative flex gap-4">
                <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700">
                  {i + 1}
                </span>
                <Link
                  to={`/stage/${stage.id}`}
                  className="card group flex-1 p-4 hover:border-indigo-300"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-950 group-hover:text-indigo-700">
                      {stage.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      {ids.length > 0 ? t.home.topicsCount(ids.length) : t.home.comingSoon}
                    </span>
                  </div>
                  <p className="mt-1 font-serif text-slate-600 italic">“{stage.symptom}”</p>
                  {ids.length > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${(confident / ids.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">
                        {t.map.counter(confident, ids.length)}
                      </span>
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        aria-labelledby="progress"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-8"
      >
        <div>
          <h2 id="progress" className="font-semibold">
            {t.home.progressTitle}
          </h2>
          <p className="text-sm text-slate-600">
            {t.home.rated(rated, topics.length)} ·{' '}
            <Link to="/review" className="link">
              {t.review.due(due)}
            </Link>
          </p>
          <p className="text-xs text-slate-500">{t.home.storedLocally}</p>
        </div>
        <button type="button" className="btn btn-danger" onClick={reset}>
          {t.home.reset}
        </button>
      </section>
    </div>
  );
}
