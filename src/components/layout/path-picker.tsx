import { useLocale } from '../../i18n/use-locale.tsx';
import { PATHS, type PathId } from '../../learning/path.ts';

type Props = {
  value: PathId;
  onChange: (path: PathId) => void;
  label?: string;
  showHints?: boolean;
};

/** A segmented control for the three paths. */
export function PathPicker({ value, onChange, label, showHints = false }: Props) {
  const { t } = useLocale();
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="sr-only">{label ?? t.path.label}</legend>
      <div
        className="inline-flex overflow-hidden rounded-md border border-slate-300"
        role="radiogroup"
        aria-label={label ?? t.path.label}
      >
        {PATHS.map((path) => (
          <button
            key={path}
            type="button"
            role="radio"
            aria-checked={value === path}
            onClick={() => onChange(path)}
            className={`px-3 py-1 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 ${
              value === path
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {t.path[path]}
          </button>
        ))}
      </div>
      {showHints && <p className="text-sm text-slate-600">{t.path.hint[value]}</p>}
    </fieldset>
  );
}
