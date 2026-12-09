import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useLocale } from '../../i18n/use-locale.tsx';
import { Icon } from '../../ui/icons.tsx';
import { useStoredFlag } from '../../ui/use-stored-flag.ts';

type Entry = { label: string; el: HTMLElement };

/**
 * Lists the blocks marked with data-toc inside the article, in page order.
 * It reruns when the article changes, for example when the reader picks another depth.
 */
function useTocEntries(ref: RefObject<HTMLElement | null>) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [active, setActive] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const collect = () => {
      // A short and a full version of one block share a label: list it once.
      const seen = new Set<string>();
      const found: Entry[] = [];
      for (const el of root.querySelectorAll<HTMLElement>('[data-toc]')) {
        const label = el.dataset.toc ?? '';
        if (!seen.has(label)) found.push({ label, el });
        seen.add(label);
      }
      setEntries(found);
    };
    collect();
    const observer = new MutationObserver(collect);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // The active entry is the last one whose top has passed a line below the header.
        const passed = entries.filter((e) => e.el.getBoundingClientRect().top < 120);
        setActive((passed.at(-1) ?? entries[0])?.el ?? null);
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, [entries]);

  return { entries, active };
}

function TocList({
  entries,
  active,
  onPick,
}: {
  entries: Entry[];
  active: HTMLElement | null;
  onPick?: () => void;
}) {
  return (
    <ol className="space-y-0.5 border-l border-slate-200 text-sm">
      {entries.map((entry, i) => (
        <li key={i}>
          <button
            type="button"
            aria-current={entry.el === active ? 'location' : undefined}
            onClick={() => {
              entry.el.scrollIntoView({ block: 'start' });
              entry.el.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
              onPick?.();
            }}
            className={`-ml-px block w-full border-l-2 py-1 pr-2 pl-3 text-left ${
              entry.el === active
                ? 'border-indigo-600 font-medium text-indigo-700'
                : 'border-transparent text-slate-600 hover:border-slate-400 hover:text-slate-900'
            }`}
          >
            {entry.label}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** A centered reading column with an "On this page" panel that the reader can hide. */
export function ReadingLayout({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const { entries, active } = useTocEntries(ref);
  const [railOpen, setRailOpen] = useStoredFlag('sd-toc', true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const hasToc = entries.length > 1;

  return (
    <div className="mx-auto flex max-w-6xl justify-center gap-12">
      <div ref={ref} className="w-full max-w-[44rem] min-w-0">
        {children}
      </div>

      {hasToc && (
        <aside className="hidden w-56 shrink-0 xl:block" aria-label={t.toc.title} data-toc-rail>
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
            {railOpen ? (
              <>
                <div className="mb-2 flex items-center justify-between">
                  <p className="eyebrow">{t.toc.title}</p>
                  <button
                    type="button"
                    className="icon-btn size-7"
                    aria-label={t.toc.hide}
                    title={t.toc.hide}
                    aria-expanded="true"
                    onClick={() => setRailOpen(false)}
                  >
                    <Icon name="close" width={14} height={14} />
                  </button>
                </div>
                <TocList entries={entries} active={active} />
              </>
            ) : (
              <button
                type="button"
                className="icon-btn ml-auto flex"
                aria-label={t.toc.show}
                title={t.toc.show}
                aria-expanded="false"
                onClick={() => setRailOpen(true)}
              >
                <Icon name="toc" />
              </button>
            )}
          </div>
        </aside>
      )}

      {hasToc && (
        <div className="fixed right-4 bottom-4 z-10 xl:hidden">
          {sheetOpen && (
            <div
              className="card absolute right-0 bottom-14 max-h-[60vh] w-72 overflow-y-auto p-4 shadow-xl"
              role="dialog"
              aria-label={t.toc.title}
            >
              <p className="eyebrow mb-2">{t.toc.title}</p>
              <TocList entries={entries} active={active} onPick={() => setSheetOpen(false)} />
            </div>
          )}
          <button
            type="button"
            className="card flex size-12 items-center justify-center text-slate-700 shadow-lg"
            aria-label={sheetOpen ? t.toc.hide : t.toc.show}
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(!sheetOpen)}
          >
            <Icon name={sheetOpen ? 'close' : 'toc'} width={20} height={20} />
          </button>
        </div>
      )}
    </div>
  );
}
