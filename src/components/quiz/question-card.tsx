import { useEffect, useRef } from 'react';
import type { Question } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';

type Props = {
  question: Question;
  /** The chosen option index, or null before the answer. */
  chosen: number | null;
  onChoose: (index: number) => void;
};

/** One question. After the answer, every option shows why it is right or wrong. */
export function QuestionCard({ question, chosen, onChoose }: Props) {
  const { t } = useLocale();
  const answered = chosen !== null;
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const correct = answered && question.options[chosen].correct;

  useEffect(() => {
    if (answered) feedbackRef.current?.focus();
  }, [answered]);

  return (
    <div data-question={question.id}>
      {question.scenario && (
        <p className="mb-2 rounded bg-slate-100 p-3 text-sm">
          <strong>{t.quiz.scenario}:</strong> {question.scenario}
        </p>
      )}
      <p className="mb-3 font-medium text-slate-900" id={`${question.id}-prompt`}>
        {question.prompt}
      </p>
      <ul className="space-y-2" aria-labelledby={`${question.id}-prompt`}>
        {question.options.map((option, index) => {
          const picked = chosen === index;
          const tone = !answered
            ? 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/60'
            : option.correct
              ? 'border-emerald-500 bg-emerald-50'
              : picked
                ? 'border-rose-500 bg-rose-50'
                : 'border-slate-200 bg-white opacity-80';
          return (
            <li key={index}>
              <button
                type="button"
                className={`w-full rounded-lg border p-3 text-left focus-visible:outline-2 focus-visible:outline-indigo-600 ${tone}`}
                disabled={answered}
                aria-pressed={picked}
                onClick={() => onChoose(index)}
              >
                <span className="block">{option.text}</span>
                {answered && (
                  <span className="mt-1 block text-sm text-slate-700">
                    {option.correct ? '✓ ' : picked ? '✗ ' : ''}
                    {option.why}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <p
          ref={feedbackRef}
          tabIndex={-1}
          role="status"
          className={`mt-3 font-semibold ${correct ? 'text-emerald-700' : 'text-rose-700'}`}
        >
          {correct ? t.quiz.correct : t.quiz.wrong}
        </p>
      )}
    </div>
  );
}
