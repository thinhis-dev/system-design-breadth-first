import { useState } from 'react';
import type { Question } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';
import { isoDate } from '../../learning/progress-types.ts';
import { QuizRunner, type QuizResult } from './quiz-runner.tsx';

type Props = {
  topicId: string;
  questions: Question[];
  /** Called with the sections to highlight; an empty list means every answer was right. */
  onResult: (result: { allCorrect: boolean; sections: string[] }) => void;
};

/** The quiz at the top of a topic page. The reader can skip it. */
export function DiagnosticQuiz({ topicId, questions, onResult }: Props) {
  const { t } = useLocale();
  const { dispatch } = useProgress();
  const [state, setState] = useState<'intro' | 'running' | 'skipped'>('intro');
  if (questions.length === 0 || state === 'skipped') return null;

  const finish = (result: QuizResult) => {
    dispatch({
      type: 'diagnostic',
      topicId,
      score: result.score,
      total: result.total,
      today: isoDate(new Date()),
    });
    onResult({
      allCorrect: result.wrong.length === 0,
      sections: [...new Set(result.wrong.map((q) => q.section))],
    });
  };

  return (
    <section
      aria-labelledby="diagnostic-title"
      className="my-8 rounded-xl border border-violet-200 bg-violet-50 p-5 font-sans text-base leading-normal"
      data-quiz="diagnostic"
      data-toc={t.toc.warmUp}
    >
      <p className="eyebrow mb-1 text-violet-700">{t.toc.warmUp}</p>
      <h2
        id="diagnostic-title"
        tabIndex={-1}
        className="text-lg font-semibold text-violet-950 focus:outline-none"
      >
        {t.quiz.diagnosticTitle}
      </h2>
      {state === 'intro' ? (
        <>
          <p className="mb-3 text-sm text-slate-700">{t.quiz.diagnosticIntro}</p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={() => setState('running')}>
              {t.quiz.start}
            </button>
            <button type="button" className="btn" onClick={() => setState('skipped')}>
              {t.quiz.skip}
            </button>
          </div>
        </>
      ) : (
        <div className="mt-3">
          <QuizRunner questions={questions} onFinish={finish} />
        </div>
      )}
    </section>
  );
}
