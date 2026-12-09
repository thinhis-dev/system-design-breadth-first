import { Link } from 'react-router';
import { useLocale } from '../i18n/use-locale.tsx';

export function NotFoundPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-xl space-y-3 py-10 text-center">
      <h1 className="font-serif text-3xl font-semibold">{t.notFound.title}</h1>
      <Link to="/" className="link">
        {t.notFound.back}
      </Link>
    </div>
  );
}
