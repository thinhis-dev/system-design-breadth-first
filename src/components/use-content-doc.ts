import { useEffect, useState } from 'react';
import type { MDXContent } from 'mdx/types';
import { loadBody, loadQuiz } from '../content/load-content.ts';
import type { Locale, Question } from '../content/schema.ts';

export type ContentDoc = { Body: MDXContent; bodyLocale: Locale; questions: Question[] };

/** Loads one topic or case study body and its quiz, in the reader's locale. */
export function useContentDoc(
  kind: 'topic' | 'case',
  id: string,
  locale: Locale,
): ContentDoc | null {
  const [doc, setDoc] = useState<{ key: string; value: ContentDoc } | null>(null);
  const key = `${kind}/${id}/${locale}`;
  useEffect(() => {
    let cancelled = false;
    Promise.all([loadBody(kind, id, locale), loadQuiz(kind, id, locale)]).then(
      ([body, questions]) => {
        if (!cancelled)
          setDoc({ key, value: { Body: body.Body, bodyLocale: body.locale, questions } });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [kind, id, locale, key]);
  return doc?.key === key ? doc.value : null;
}
