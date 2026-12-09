import { useLocale } from '../../i18n/use-locale.tsx';
import { PATHS, type PathId } from '../../learning/path.ts';

type Props = {
  value: PathId;
  onChange: (path: PathId) => void;
  label?: string;
  /** Large cards with a hint under each path, for the home page. */
  cards?: boolean;
  /** Stretch the segmented control to the full width. */
  wide?: boolean;
};

/** A radio group for the three paths: a compact segmented control, or cards. */
export function PathPicker({ value, onChange, label, cards = false, wide = false }: Props) {
  const { t } = useLocale();
  const name = label ?? t.path.label;
  return (
    <div
      role="radiogroup"
      aria-label={name}
      className={
        cards
          ? 'grid gap-3 sm:grid-cols-3'
          : `${wide ? 'flex w-full *:flex-1' : 'inline-flex'} rounded-lg border border-slate-200 bg-slate-100 p-0.5`
      }
    >
      {PATHS.map((path) => {
        const checked = value === path;
        return (
          <button
            key={path}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(path)}
            className={
              cards
                ? `rounded-xl border-2 p-4 text-left ${checked ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white hover:border-slate-300'}`
                : `rounded-md py-1 font-medium whitespace-nowrap ${wide ? 'px-1 text-[0.8125rem]' : 'px-2 text-sm'} ${checked ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`
            }
          >
            <span className={cards ? 'block font-semibold text-slate-950' : undefined}>
              {t.path[path]}
            </span>
            {cards && (
              <span className="mt-1 block text-sm text-slate-600">{t.path.hint[path]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
