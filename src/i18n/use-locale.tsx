import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Locale } from '../content/schema.ts';
import { en, type Strings } from './en.ts';

const LOCALE_KEY = 'sd-locale';

/** UI strings per locale. A locale without its own strings falls back to English. */
const strings: Record<Locale, Strings> = { en, vi: en };

/** Locales the reader can pick today. Vietnamese arrives after v1. */
export const ACTIVE_LOCALES: Locale[] = ['en'];

type LocaleStore = { locale: Locale; setLocale: (locale: Locale) => void; t: Strings };
const LocaleContext = createContext<LocaleStore | null>(null);

function initialLocale(): Locale {
  const stored = localStorage.getItem(LOCALE_KEY) as Locale | null;
  return stored && ACTIVE_LOCALES.includes(stored) ? stored : 'en';
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setState] = useState<Locale>(initialLocale);
  const setLocale = (next: Locale) => {
    localStorage.setItem(LOCALE_KEY, next);
    setState(next);
  };
  return (
    <LocaleContext value={{ locale, setLocale, t: strings[locale] }}>{children}</LocaleContext>
  );
}

export function useLocale(): LocaleStore {
  const store = useContext(LocaleContext);
  if (!store) throw new Error('useLocale needs a LocaleProvider');
  return store;
}
