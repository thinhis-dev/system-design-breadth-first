import { useEffect, useId, useState } from 'react';
import type { Level } from '../content/schema.ts';
import { useLocale } from '../i18n/use-locale.tsx';
import { useTheme } from '../ui/theme.tsx';
import { isShown, useTopicView } from './sections/topic-view-context.tsx';

type MermaidApi = typeof import('mermaid').default;
let mermaidPromise: Promise<MermaidApi> | null = null;

/** Loads Mermaid once, on the first page that has a diagram. */
function loadMermaid(): Promise<MermaidApi> {
  mermaidPromise ??= import('mermaid').then(({ default: mermaid }) => mermaid);
  return mermaidPromise;
}

const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const COLORS = {
  light: { node: '#e0f2fe', border: '#0369a1', text: '#0f172a', line: '#475569', note: '#fef3c7' },
  dark: { node: '#0c2a43', border: '#38bdf8', text: '#e2e8f0', line: '#94a3b8', note: '#3b2a10' },
};

/** Mermaid config for the current theme. SVG labels, because HTML labels pick up page styles and clip. */
function mermaidConfig(dark: boolean) {
  const c = COLORS[dark ? 'dark' : 'light'];
  return {
    startOnLoad: false,
    securityLevel: 'strict' as const,
    htmlLabels: false,
    theme: 'base' as const,
    darkMode: dark,
    fontFamily: FONT,
    themeVariables: {
      darkMode: dark,
      fontFamily: FONT,
      primaryColor: c.node,
      primaryBorderColor: c.border,
      primaryTextColor: c.text,
      secondaryColor: c.node,
      tertiaryColor: c.node,
      lineColor: c.line,
      textColor: c.text,
      actorBkg: c.node,
      actorBorder: c.border,
      actorTextColor: c.text,
      signalColor: c.text,
      signalTextColor: c.text,
      labelTextColor: c.text,
      noteBkgColor: c.note,
      noteTextColor: c.text,
      edgeLabelBackground: dark ? '#1e293b' : '#ffffff',
    },
  };
}

type Props = { children: string; level?: Level; caption?: string };

/** A Mermaid diagram. The source is the children text. */
export function Diagram({ children, level = 'breadth', caption }: Props) {
  const view = useTopicView();
  const { t } = useLocale();
  const { dark } = useTheme();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const source = String(children).trim();
  const [result, setResult] = useState<{ svg?: string; failed?: boolean }>({});
  const visible = isShown(view, level, null);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    loadMermaid()
      .then((mermaid) => {
        mermaid.initialize(mermaidConfig(dark));
        return mermaid.render(`${id}-${dark ? 'dark' : 'light'}`, source);
      })
      .then(({ svg }) => !cancelled && setResult({ svg }))
      .catch(() => !cancelled && setResult({ failed: true }));
    return () => {
      cancelled = true;
    };
  }, [id, source, visible, dark]);

  if (!visible) return null;
  return (
    <figure className="my-6 rounded-xl border border-slate-200 bg-white p-4" data-diagram>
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
