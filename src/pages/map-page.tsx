import { useState } from 'react';
import { TopicMap } from '../components/map/topic-map.tsx';
import { useLocale } from '../i18n/use-locale.tsx';
import { MAP_FILTERS, type MapFilter } from '../learning/gaps.ts';

export function MapPage() {
  const { t } = useLocale();
  const [filter, setFilter] = useState<MapFilter>('all');
  return (
    <div className="space-y-4">
      <header>
        <h1 className="font-serif text-4xl font-semibold">{t.map.title}</h1>
        <p className="text-slate-700">{t.map.intro}</p>
      </header>
      <div role="radiogroup" aria-label="Filter" className="flex flex-wrap gap-2">
        {MAP_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={filter === f}
            onClick={() => setFilter(f)}
            className={`btn ${filter === f ? 'btn-primary' : ''}`}
          >
            {t.map.filters[f]}
          </button>
        ))}
      </div>
      <TopicMap filter={filter} />
    </div>
  );
}
