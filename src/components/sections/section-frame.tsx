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
  return (
    <section
      data-section={id}
      data-level={level}
      data-highlight={highlighted || undefined}
      className={`prose-section rounded-lg border p-4 sm:p-5 ${
        highlighted
          ? 'border-rose-400 bg-rose-50 ring-2 ring-rose-300'
          : 'border-slate-200 bg-white'
      }`}
    >
      <header className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold text-slate-900">{title ?? t.sections[id]}</h2>
        {level !== 'breadth' && (
          <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${LEVEL_BADGE[level]}`}>
            {t.levels[level]}
          </span>
        )}
      </header>
      <div className="space-y-3 leading-relaxed text-slate-800">{children}</div>
    </section>
  );
}

/** Makes a section component for one section id, for example <Problem>. */
export const makeSection = (id: string) =>
  function Section(props: SectionProps) {
    return <SectionFrame id={id} {...props} />;
  };
