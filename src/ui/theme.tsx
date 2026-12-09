import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/** Must match the inline script in index.html, which applies the theme before the first paint. */
const THEME_KEY = 'sd-theme';

export const THEMES = ['system', 'light', 'dark'] as const;
export type ThemeChoice = (typeof THEMES)[number];
type ThemeStore = { choice: ThemeChoice; dark: boolean; setChoice: (choice: ThemeChoice) => void };

const ThemeContext = createContext<ThemeStore | null>(null);
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function storedChoice(): ThemeChoice {
  const stored = localStorage.getItem(THEME_KEY) as ThemeChoice | null;
  return stored && THEMES.includes(stored) ? stored : 'system';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setState] = useState<ThemeChoice>(storedChoice);
  const [systemDark, setSystemDark] = useState(() => media().matches);
  const dark = choice === 'dark' || (choice === 'system' && systemDark);

  useEffect(() => {
    const query = media();
    const onChange = () => setSystemDark(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const setChoice = (next: ThemeChoice) => {
    localStorage.setItem(THEME_KEY, next);
    setState(next);
  };
  return <ThemeContext value={{ choice, dark, setChoice }}>{children}</ThemeContext>;
}

export function useTheme(): ThemeStore {
  const store = useContext(ThemeContext);
  if (!store) throw new Error('useTheme needs a ThemeProvider');
  return store;
}
