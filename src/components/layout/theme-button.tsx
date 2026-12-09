import { useLocale } from '../../i18n/use-locale.tsx';
import { Icon } from '../../ui/icons.tsx';
import { THEMES, useTheme } from '../../ui/theme.tsx';

const ICON = { system: 'monitor', light: 'sun', dark: 'moon' } as const;

/** Cycles the theme: system, light, dark. */
export function ThemeButton() {
  const { t } = useLocale();
  const { choice, setChoice } = useTheme();
  const next = THEMES[(THEMES.indexOf(choice) + 1) % THEMES.length];
  const label = t.theme.button(t.theme[choice], t.theme[next]);
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label={label}
      title={label}
      data-theme-choice={choice}
      onClick={() => setChoice(next)}
    >
      <Icon name={ICON[choice]} />
    </button>
  );
}
