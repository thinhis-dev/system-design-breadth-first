import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { QuizRunner } from '../components/quiz/quiz-runner.tsx';
import { loadQuestionsByIds, type OwnedQuestion } from '../content/load-content.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { dueIds } from '../learning/leitner.ts';
import { useProgress } from '../learning/progress-store.tsx';
import { isoDate } from '../learning/progress-types.ts';

export function ReviewPage() {
  const { t, locale } = useLocale();
  const { progress, dispatch } = useProgress();
  const today = isoDate(new Date());
  const queuedIds = Object.keys(progress.answers);
  const queueKey = queuedIds.sort().join(',');
  const [questions, setQuestions] = useState<Map<string, OwnedQuestion> | null>(null);
  // The session is fixed when the page opens, so answering does not reshuffle it.
  const [sessionIds] = useState(() => dueIds(progress.answers, today));

  useEffect(() => {
    let cancelled = false;
    loadQuestionsByIds(queueKey ? queueKey.split(',') : [], locale).then((list) => {
      if (!cancelled) setQuestions(new Map(list.map((q) => [q.id, q])));
    });
    return () => {
      cancelled = true;
    };
  }, [queueKey, locale]);

  const session = useMemo(
    () =>
      questions ? sessionIds.map((id) => questions.get(id)).filter((q) => q !== undefined) : [],
    [questions, sessionIds],
  );
  const upcoming = Object.entries(progress.answers)
    .filter(([id]) => !sessionIds.includes(id))
    .sort(([, a], [, b]) => a.due.localeCompare(b.due));

  if (!questions) return <p className="text-slate-500">{t.topic.loading}</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-serif text-4xl font-semibold">{t.review.title}</h1>
        <p className="text-slate-700">{t.review.intro}</p>
      </header>

      {queuedIds.length === 0 && sessionIds.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-4">{t.review.empty}</p>
      ) : session.length > 0 ? (
        <section
          className="rounded-lg border border-slate-200 bg-white p-4"
          aria-label={t.review.due(session.length)}
        >
          <p className="mb-3 font-semibold">{t.review.due(session.length)}</p>
          <QuizRunner
            questions={session}
            onAnswer={(q, correct) =>
              dispatch({ type: 'answer', questionId: q.id, correct, today })
            }
            renderContext={(q) => {
              const owner = (q as OwnedQuestion).owner;
              return (
                <p className="mb-2 text-sm text-slate-600">
                  {t.review.from}:{' '}
                  <Link to={`/${owner.kind}/${owner.id}`} className="link">
                    {owner.title}
                  </Link>
                </p>
              );
            }}
          />
        </section>
      ) : (
        <p className="rounded-lg border border-slate-200 bg-white p-4">{t.review.nothingDue}</p>
      )}

      {upcoming.length > 0 && (
        <section aria-labelledby="upcoming">
          <h2 id="upcoming" className="mb-2 text-xl font-semibold">
            {t.review.upcoming}
          </h2>
          <ul className="space-y-2" data-review-upcoming>
            {upcoming.map(([id, entry]) => {
              const q = questions.get(id);
              return (
                <li
                  key={id}
                  className="rounded border border-slate-200 bg-white p-3 text-sm"
                  data-question={id}
                >
                  <p className="font-medium">{q?.prompt ?? id}</p>
                  <p className="text-slate-600">
                    {q && `${q.owner.title} · `}
                    {t.review.box(entry.box)} · {t.review.dueOn(entry.due)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
