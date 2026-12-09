import { Link } from 'react-router';
import { useLocale } from '../../i18n/use-locale.tsx';
import { Icon } from '../../ui/icons.tsx';

type Target = { to: string; title: string } | undefined;

/** Previous and next links at the end of a reading page. */
export function PrevNext({
  label,
  previous,
  next,
}: {
  label: string;
  previous: Target;
  next: Target;
}) {
  const { t } = useLocale();
  const box =
    'card group flex flex-1 flex-col gap-1 p-4 hover:border-indigo-300 hover:bg-indigo-50/40';
  return (
    <nav aria-label={label} className="mt-12 flex flex-col gap-3 font-sans sm:flex-row">
      {previous ? (
        <Link to={previous.to} className={box} rel="prev">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Icon name="arrowLeft" width={14} height={14} /> {t.topic.previous}
          </span>
          <span className="font-medium text-slate-900 group-hover:text-indigo-700">
            {previous.title}
          </span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
      {next && (
        <Link to={next.to} className={`${box} sm:items-end sm:text-right`} rel="next">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            {t.topic.next} <Icon name="arrowRight" width={14} height={14} />
          </span>
          <span className="font-medium text-slate-900 group-hover:text-indigo-700">
            {next.title}
          </span>
        </Link>
      )}
    </nav>
  );
}
