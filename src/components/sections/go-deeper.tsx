import type { ReactNode } from 'react';
import type { Level } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { SectionFrame } from './section-frame.tsx';
import { isShown, useTopicView } from './topic-view-context.tsx';

type Props = { level?: Level; items?: string[]; title?: string; children?: ReactNode };

/**
 * Advanced sub-topics.
 * - `<GoDeeper level="breadth" items={[...]} />` lists the titles.
 * - `<GoDeeper level="detail" title="...">` gives a short answer, `level="deep"` the full one.
 *   Each one renders as a titled block inside its own frame.
 */
export function GoDeeper({ level = 'breadth', items, title, children }: Props) {
  const view = useTopicView();
  const { t } = useLocale();
  if (!isShown(view, level, 'go-deeper')) return null;
  if (items) {
    return (
      <SectionFrame id="go-deeper" level={level}>
        <p className="text-sm text-slate-600">Advanced sub-topics to look up when you need them:</p>
        <ul className="list-disc space-y-1 pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </SectionFrame>
    );
  }
  return (
    <SectionFrame id="go-deeper" level={level} title={`${t.sections['go-deeper']}: ${title ?? ''}`}>
      {children}
    </SectionFrame>
  );
}
