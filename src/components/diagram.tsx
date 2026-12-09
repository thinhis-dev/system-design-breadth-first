import { useEffect, useId, useState } from 'react';
import type { Level } from '../content/schema.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { isShown, useTopicView } from './sections/topic-view-context.tsx';

type MermaidApi = typeof import('mermaid').default;
let mermaidPromise: Promise<MermaidApi> | null = null;

/** Loads Mermaid once, on the first page that has a diagram. */
function loadMermaid(): Promise<MermaidApi> {
  mermaidPromise ??= import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: {
        primaryColor: '#e0f2fe',
        primaryBorderColor: '#0369a1',
        primaryTextColor: '#0f172a',
        lineColor: '#475569',
        fontFamily: 'inherit',
      },
    });
    return mermaid;
  });
  return mermaidPromise;
}

type Props = { children: string; level?: Level; caption?: string };

/** A Mermaid diagram. The source is the children text. */
export function Diagram({ children, level = 'breadth', caption }: Props) {
  const view = useTopicView();
  const { t } = useLocale();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const source = String(children).trim();
  const [result, setResult] = useState<{ svg?: string; failed?: boolean }>({});
  const visible = isShown(view, level, null);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    loadMermaid()
      .then((mermaid) => mermaid.render(id, source))
      .then(({ svg }) => !cancelled && setResult({ svg }))
      .catch(() => !cancelled && setResult({ failed: true }));
    return () => {
      cancelled = true;
    };
  }, [id, source, visible]);

  if (!visible) return null;
  return (
    <figure className="my-4 rounded-lg border border-slate-200 bg-white p-3" data-diagram>
      {result.svg ? (
        <div
          className="flex justify-center overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: result.svg }}
        />
      ) : result.failed ? (
        <>
          <p className="text-sm text-rose-700">{t.diagram.failed}</p>
          <pre className="overflow-x-auto text-xs">{source}</pre>
        </>
      ) : (
        <pre className="overflow-x-auto text-xs text-slate-400" aria-busy="true">
          {source}
        </pre>
      )}
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-slate-600">{caption}</figcaption>
      )}
    </figure>
  );
}
