import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router';
import type { Locale } from '../../content/schema.ts';
import { ACTIVE_LOCALES, useLocale } from '../../i18n/use-locale.tsx';
import { dueIds } from '../../learning/leitner.ts';
import { useProgress } from '../../learning/progress-store.tsx';
import { isoDate } from '../../learning/progress-types.ts';
import { Icon } from '../../ui/icons.tsx';
import { useMediaQuery } from '../../ui/use-media-query.ts';
import { useStoredFlag } from '../../ui/use-stored-flag.ts';
import { PathPicker } from './path-picker.tsx';
import { SideNav } from './side-nav.tsx';
import { ThemeButton } from './theme-button.tsx';

export function AppLayout() {
  const { t, locale, setLocale } = useLocale();
  const { progress, dispatch } = useProgress();
  // The drawer is the topic list on small screens; the sidebar flag is its desktop twin.
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useStoredFlag('sd-sidebar', true);
  const { pathname } = useLocation();
  const due = dueIds(progress.answers, isoDate(new Date())).length;

  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const desktop = useMediaQuery('(min-width: 1024px)');
  const expanded = desktop ? sidebarOpen : drawerOpen;
  const toggle = () => (desktop ? setSidebarOpen(!sidebarOpen) : setDrawerOpen(!drawerOpen));

  const language = (
    <label className="flex items-center gap-1 text-sm">
      <span className="sr-only">{t.language}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="rounded-md border border-slate-300 bg-white px-1.5 py-1 text-sm text-slate-700"
      >
        <option value="en">English</option>
        <option value="vi" disabled={!ACTIVE_LOCALES.includes('vi')}>
          Tiếng Việt (soon)
        </option>
      </select>
    </label>
  );
  const pathPicker = (
    <PathPicker
      value={progress.path}
      onChange={(path) => dispatch({ type: 'setPath', path })}
      wide
    />
  );

  const topLink = ({ isActive }: { isActive: boolean }) =>
    `flex items-center rounded-md px-2.5 py-1.5 text-sm font-medium ${isActive ? 'bg-slate-100 text-slate-950' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`;
  const mainNav = (
    <nav aria-label="Main" className="flex flex-col gap-1 md:flex-row">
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
            className="ml-1.5 rounded-full bg-rose-600 px-1.5 text-xs leading-5 text-white"
            data-due-count
          >
            {t.review.due(due)}
          </span>
        )}
      </NavLink>
    </nav>
  );

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:p-2"
      >
        {t.skipToContent}
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="flex h-14 items-center gap-2 px-2 sm:px-4">
          <button
            type="button"
            className="icon-btn"
            aria-expanded={expanded}
            aria-controls="side-nav"
            aria-label={expanded ? t.nav.hideSidebar : t.nav.showSidebar}
            title={expanded ? t.nav.hideSidebar : t.nav.showSidebar}
            onClick={toggle}
          >
            <Icon name="sidebar" className="hidden lg:block" />
            <Icon name={drawerOpen ? 'close' : 'menu'} className="lg:hidden" />
          </button>
          <Link
            to="/"
            className="mr-2 flex min-w-0 items-center gap-2 font-semibold text-slate-950"
          >
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-md bg-indigo-600 font-serif text-sm text-white"
            >
              SD
            </span>
            <span className="truncate">{t.siteTitle}</span>
          </Link>
          <div className="hidden md:block">{mainNav}</div>
          <div className="ml-auto">
            <ThemeButton />
          </div>
        </div>
      </header>

      <div className="flex">
        {drawerOpen && (
          <div
            className="fixed inset-0 top-14 z-20 bg-slate-950/30 lg:hidden"
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
          />
        )}
        <aside
          id="side-nav"
          className={`${drawerOpen ? 'fixed inset-y-0 top-14 left-0 z-20 w-80 max-w-[85vw] shadow-xl' : 'hidden'} ${sidebarOpen ? 'lg:sticky lg:block' : 'lg:hidden'} overflow-y-auto border-r border-slate-200 bg-slate-50 p-3 lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-72 lg:shrink-0 lg:shadow-none`}
        >
          <div className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 md:hidden">
            {mainNav}
          </div>
          <div className="mb-4 flex flex-col gap-2 border-b border-slate-200 px-2 pb-4">
            <p className="eyebrow">{t.path.yourPath}</p>
            {pathPicker}
            {language}
          </div>
          <SideNav onNavigate={() => setDrawerOpen(false)} />
        </aside>
        <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
