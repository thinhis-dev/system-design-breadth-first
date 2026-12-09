import type { ReactNode } from 'react';
import type { Level } from '../../content/schema.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { isShown, useTopicView } from './topic-view-context.tsx';

export type SectionProps = { level?: Level; title?: string; children?: ReactNode };

const LEVEL_BADGE: Record<Level, string> = {
  breadth: 'bg-sky-100 text-sky-900',
  detail: 'bg-amber-100 text-amber-900',
  deep: 'bg-fuchsia-100 text-fuchsia-900',
};

/** Renders a layer section when the current path shows its level. */
export function SectionFrame({
  id,
  level = 'breadth',
  title,
  children,
}: SectionProps & { id: string }) {
  const view = useTopicView();
  const { t } = useLocale();
  if (!isShown(view, level, id)) return null;
  const highlighted = view.highlight.has(id);
  const heading = title ?? t.sections[id];
  return (
    <section
      data-section={id}
      data-level={level}
      data-highlight={highlighted || undefined}
      data-toc={heading}
      className={`my-10 first:mt-0 ${highlighted ? '-mx-4 rounded-xl bg-rose-50 px-4 py-4 ring-1 ring-rose-300' : ''}`}
    >
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <h2 tabIndex={-1} className="text-[1.6rem] leading-tight font-semibold focus:outline-none">
          {heading}
        </h2>
        {level !== 'breadth' && (
          <span
            className={`rounded-full px-2 py-0.5 font-sans text-xs font-medium ${LEVEL_BADGE[level]}`}
          >
            {t.levels[level]}
          </span>
        )}
        {highlighted && (
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-800">
            {t.topic.rereadBadge}
          </span>
        )}
      </header>
      <div>{children}</div>
    </section>
  );
}

/** Makes a section component for one section id, for example <Problem>. */
export const makeSection = (id: string) =>
  function Section(props: SectionProps) {
    return <SectionFrame id={id} {...props} />;
  };
