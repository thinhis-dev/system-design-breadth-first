import { useState, type ReactNode } from 'react';
import type { Question } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { QuestionCard } from './question-card.tsx';

export type QuizResult = { score: number; total: number; wrong: Question[] };

type Props = {
  questions: Question[];
  onAnswer?: (question: Question, correct: boolean) => void;
  onFinish?: (result: QuizResult) => void;
  /** Extra text above each question, for example its topic on the review page. */
  renderContext?: (question: Question) => ReactNode;
};

/** Runs questions one at a time. Shared by the diagnostic quiz, the check quiz and the review page. */
export function QuizRunner({ questions, onAnswer, onFinish, renderContext }: Props) {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) return <p className="text-slate-600">{t.quiz.none}</p>;
  const question = questions[index];
  const last = index === questions.length - 1;

  const choose = (option: number) => {
    const correct = question.options[option].correct;
    setChosen(option);
    if (!correct) setWrong((w) => [...w, question]);
    onAnswer?.(question, correct);
  };

  const next = () => {
    if (last) {
      setFinished(true);
      onFinish?.({ score: questions.length - wrong.length, total: questions.length, wrong });
      return;
    }
    setIndex(index + 1);
    setChosen(null);
  };

  if (finished) {
    return (
      <div>
        <p className="font-semibold" role="status">
          {t.quiz.score(questions.length - wrong.length, questions.length)}
        </p>
        <button
          type="button"
          className="btn mt-2"
          onClick={() => {
            setIndex(0);
            setChosen(null);
            setWrong([]);
            setFinished(false);
          }}
        >
          {t.quiz.again}
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-wide text-slate-500">
        {t.quiz.question(index + 1, questions.length)}
      </p>
      {renderContext?.(question)}
      <QuestionCard key={question.id} question={question} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <button type="button" className="btn btn-primary mt-3" onClick={next}>
          {last ? t.quiz.finish : t.quiz.next}
        </button>
      )}
    </div>
  );
}
