import type { ReactNode } from 'react';
import { useLocale } from '../i18n/use-locale.tsx';

type Props = { title: string; notice: ReactNode; controls: ReactNode; children: ReactNode };

/** Shared layout for every demo: controls, the picture, and a "what to notice" caption. */
export function DemoFrame({ title, notice, controls, children }: Props) {
  const { t } = useLocale();
  return (
    <figure
      className="my-8 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 font-sans text-base leading-normal"
      data-demo
    >
      <figcaption className="mb-3 font-semibold text-indigo-950">{title}</figcaption>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">{controls}</div>
      <div className="overflow-x-auto rounded bg-white p-2">{children}</div>
      <p className="mt-3 text-sm text-slate-700">
        <strong>{t.demo.notice}:</strong> {notice}
      </p>
    </figure>
  );
}

export const demoButton =
  'rounded border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 aria-pressed:bg-indigo-600 aria-pressed:text-white';
