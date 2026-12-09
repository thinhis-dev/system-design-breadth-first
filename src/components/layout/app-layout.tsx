import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import type { Locale } from '../../content/schema.ts';
import { ACTIVE_LOCALES, useLocale } from '../../i18n/use-locale.tsx';
import { dueIds } from '../../learning/leitner.ts';
import { useProgress } from '../../learning/progress-store.tsx';
import { isoDate } from '../../learning/progress-types.ts';
import { PathPicker } from './path-picker.tsx';
import { SideNav } from './side-nav.tsx';

export function AppLayout() {
  const { t, locale, setLocale } = useLocale();
  const { progress, dispatch } = useProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const due = dueIds(progress.answers, isoDate(new Date())).length;

  useEffect(() => setMenuOpen(false), [pathname]);

  const settings = (
    <>
      <PathPicker value={progress.path} onChange={(path) => dispatch({ type: 'setPath', path })} />
      <label className="flex items-center gap-1 text-sm">
        <span className="sr-only">{t.language}</span>
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
          className="w-auto rounded border border-slate-300 bg-white px-1 py-1 text-sm"
        >
          <option value="en">English</option>
          <option value="vi" disabled={!ACTIVE_LOCALES.includes('vi')}>
            Tiếng Việt (soon)
          </option>
        </select>
      </label>
    </>
  );

  const topLink = ({ isActive }: { isActive: boolean }) =>
    `rounded px-2 py-1 text-sm ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
      >
        {t.skipToContent}
      </a>
      <header className="z-30 border-b border-slate-200 bg-white/95 backdrop-blur lg:sticky lg:top-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
          <button
            type="button"
            className="btn lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="side-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            ☰ <span className="sr-only">{t.nav.stages}</span>
          </button>
          <Link to="/" className="font-semibold text-slate-900">
            {t.siteTitle}
          </Link>
          <nav aria-label="Main" className="flex flex-wrap gap-1">
            <NavLink to="/map" className={topLink}>
              {t.nav.map}
            </NavLink>
            <NavLink to="/cases" className={topLink}>
              {t.nav.cases}
            </NavLink>
            <NavLink to="/review" className={topLink}>
              {t.nav.review}
              {due > 0 && (
                <span
                  className="ml-1 rounded-full bg-rose-600 px-1.5 text-xs text-white"
                  data-due-count
                >
                  {t.review.due(due)}
                </span>
              )}
            </NavLink>
          </nav>
          <div className="ml-auto hidden items-center gap-3 lg:flex">{settings}</div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 lg:flex-row">
        <aside
          id="side-nav"
          className={`${menuOpen ? 'block' : 'hidden'} -mx-4 w-screen border-b border-slate-200 bg-white p-4 lg:sticky lg:top-14 lg:mx-0 lg:block lg:h-[calc(100vh-3.5rem)] lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:px-0`}
        >
          <div className="mb-4 flex flex-col gap-3 lg:hidden">{settings}</div>
          <SideNav onNavigate={() => setMenuOpen(false)} />
        </aside>
        <main id="main" className="min-w-0 flex-1 py-6">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
