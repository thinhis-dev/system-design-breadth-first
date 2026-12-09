import { Link } from 'react-router';
import { CAPSTONE_ID, cases } from '../content/load-content.ts';
import { useLocale } from '../i18n/use-locale.tsx';

export function CaseListPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <header>
        <h1 className="font-serif text-4xl font-semibold">{t.cases.title}</h1>
        <p className="text-slate-700">{t.cases.intro}</p>
      </header>
      <ol className="grid gap-3 sm:grid-cols-2">
        {cases.map((c) => (
          <li
            key={c.id}
            className={`rounded-lg border bg-white p-4 ${c.id === CAPSTONE_ID ? 'border-indigo-400 sm:col-span-2' : 'border-slate-200'}`}
          >
            {c.id === CAPSTONE_ID && (
              <p className="text-xs font-semibold text-indigo-700">{t.cases.capstone}</p>
            )}
            <Link to={`/case/${c.id}`} className="link font-medium">
              {c.title}
            </Link>
            <p className="text-sm text-slate-600">{c.summary}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
