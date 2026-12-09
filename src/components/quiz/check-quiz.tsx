import type { Question } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';
import { isoDate } from '../../learning/progress-types.ts';
import { QuizRunner } from './quiz-runner.tsx';

/** The quiz at the end of a page. A wrong answer goes to the review queue. */
export function CheckQuiz({ questions }: { questions: Question[] }) {
  const { t } = useLocale();
  const { dispatch } = useProgress();
  if (questions.length === 0) return null;
  return (
    <section
      aria-labelledby="check-title"
      className="rounded-lg border border-emerald-200 bg-emerald-50 p-4"
      data-quiz="check"
    >
      <h2 id="check-title" className="text-lg font-semibold text-emerald-950">
        {t.quiz.checkTitle}
      </h2>
      <p className="mb-3 text-sm text-slate-700">{t.quiz.queued}</p>
      <QuizRunner
        questions={questions}
        onAnswer={(q, correct) =>
          dispatch({ type: 'answer', questionId: q.id, correct, today: isoDate(new Date()) })
        }
      />
    </section>
  );
}
