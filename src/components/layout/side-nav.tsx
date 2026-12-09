import { NavLink } from 'react-router';
import { stages, topicsOfStage } from '../../content/load-content.ts';
import { useLocale } from '../../i18n/use-locale.tsx';
import { useProgress } from '../../learning/progress-store.tsx';

/** Stages and their topics, in story order. */
export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLocale();
  const { progress } = useProgress();
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded px-2 py-1 text-sm ${isActive ? 'bg-indigo-100 font-medium text-indigo-950' : 'text-slate-700 hover:bg-slate-100'}`;
  return (
    <nav aria-label={t.nav.stages} className="space-y-4">
      {stages.map((stage) => (
        <div key={stage.id}>
          <NavLink to={`/stage/${stage.id}`} className={navClass} onClick={onNavigate} end>
            <span className="font-semibold">{stage.short}</span> {stage.title}
          </NavLink>
          <ul className="ml-3 border-l border-slate-200 pl-2">
            {topicsOfStage(stage.id).map((topic) => {
              const optional = progress.path === 'breadth' && topic.tier === 'advanced';
              return (
                <li key={topic.id}>
                  <NavLink to={`/topic/${topic.id}`} className={navClass} onClick={onNavigate}>
                    <span className={optional ? 'text-slate-400' : undefined}>{topic.title}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
