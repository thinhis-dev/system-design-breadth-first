import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { stages, topicById, topicsOfStage } from '../../content/load-content.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';
import { Icon } from '../../ui/icons.tsx';
import { RATING_DOT } from '../map/rating-buttons.tsx';

/** The stage of the page being shown, if any. */
function stageOfPath(pathname: string): string | undefined {
  const [, kind, id] = pathname.split('/');
  if (kind === 'stage') return id;
  if (kind === 'topic') return topicById.get(id)?.stage;
}

/** Stages and their topics, in story order. Only the current stage starts open. */
export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLocale();
  const { progress } = useProgress();
  const { pathname } = useLocation();
  const current = stageOfPath(pathname);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(current ? [current] : []));

  useEffect(() => {
    if (current) setOpen((o) => (o.has(current) ? o : new Set([...o, current])));
  }, [current]);

  const toggle = (id: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const topicClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-md px-2 py-1 text-sm ${isActive ? 'bg-white font-medium text-indigo-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;

  return (
    <nav aria-label={t.nav.stages}>
      <p className="eyebrow mb-2 px-2">{t.nav.stages}</p>
      <ul className="space-y-0.5">
        {stages.map((stage) => {
          const list = topicsOfStage(stage.id);
          const isOpen = open.has(stage.id);
          return (
            <li key={stage.id}>
              <div className="flex items-center">
                <button
                  type="button"
                  className="icon-btn size-7"
                  aria-expanded={isOpen}
                  aria-label={`${stage.short} ${stage.title}`}
                  onClick={() => toggle(stage.id)}
                  disabled={list.length === 0}
                >
                  <Icon
                    name="chevron"
                    width={14}
                    height={14}
                    className={`transition-transform ${isOpen ? 'rotate-90' : ''} ${list.length === 0 ? 'opacity-30' : ''}`}
                  />
                </button>
                <NavLink
                  to={`/stage/${stage.id}`}
                  end
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex min-w-0 flex-1 items-baseline gap-2 rounded-md px-1.5 py-1 text-sm ${isActive ? 'font-semibold text-indigo-700' : 'font-medium text-slate-800 hover:text-slate-950'}`
                  }
                >
                  <span className="w-6 shrink-0 text-xs text-slate-500">{stage.short}</span>
                  <span className="truncate">{stage.title}</span>
                </NavLink>
              </div>
              {isOpen && list.length > 0 && (
                <ul className="mt-0.5 mb-2 ml-[1.1rem] space-y-0.5 border-l border-slate-200 pl-2">
                  {list.map((topic) => {
                    const optional = progress.path === 'breadth' && topic.tier === 'advanced';
                    const rating = progress.topics[topic.id]?.rating ?? 'none';
                    return (
                      <li key={topic.id}>
                        <NavLink
                          to={`/topic/${topic.id}`}
                          className={topicClass}
                          onClick={onNavigate}
                        >
                          <span
                            className={`size-2 shrink-0 rounded-full ${RATING_DOT[rating]}`}
                            title={t.rating[rating]}
                          />
                          <span className={optional ? 'text-slate-400' : undefined}>
                            {topic.title}
                          </span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
