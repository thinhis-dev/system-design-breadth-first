import { useState } from 'react';
import { DemoFrame, demoButton } from './demo-frame.tsx';
import {
  averageLatency,
  createCache,
  hitRatio,
  readKey,
  type CacheState,
} from './sim/cache-sim.ts';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
const CAPACITY = 3;

export default function CacheDemo() {
  const [cache, setCache] = useState<CacheState>(() => createCache(CAPACITY));
  const [lastKey, setLastKey] = useState<string | null>(null);

  const read = (key: string) => {
    setLastKey(key);
    setCache((c) => readKey(c, key));
  };
  const readHotMix = () => {
    // 80% of reads go to two hot keys, the rest spread over the others.
    const pattern = ['A', 'B', 'A', 'C', 'B', 'A', 'D', 'B', 'A', 'E'];
    setCache((c) => pattern.reduce(readKey, c));
    setLastKey(null);
  };

  return (
    <DemoFrame
      title={`LRU cache (${CAPACITY} slots) in front of a slow database`}
      notice="A miss costs a database trip (50 ms). When the cache is full, the least recently used key is evicted. Read the hot mix: a small cache gets a high hit ratio when a few keys get most reads. Read all six keys in a loop and the ratio drops to zero, because each key is evicted before it is read again."
      controls={
        <>
          {KEYS.map((key) => (
            <button key={key} type="button" className={demoButton} onClick={() => read(key)}>
              Read {key}
            </button>
          ))}
          <button type="button" className={demoButton} onClick={readHotMix}>
            Read a hot mix (10 reads)
          </button>
          <button
            type="button"
            className={demoButton}
            onClick={() => (setCache(createCache(CAPACITY)), setLastKey(null))}
          >
            Reset
          </button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-4 p-2 text-sm">
        <div>
          <div className="mb-1 text-xs text-slate-500">Cache, least recent first</div>
          <div className="flex gap-2">
            {Array.from({ length: CAPACITY }, (_, i) => (
              <div
                key={i}
                className="flex h-12 w-12 items-center justify-center rounded border-2 border-sky-500 bg-sky-50 text-lg font-semibold"
              >
                {cache.keys[i] ?? ''}
              </div>
            ))}
          </div>
        </div>
        <div className="text-slate-500">→ miss →</div>
        <div className="rounded border-2 border-slate-400 bg-slate-50 px-3 py-2">
          Database (50 ms)
        </div>
      </div>
      <p className="p-2 text-sm" aria-live="polite">
        {lastKey && cache.lastHit !== null && (
          <span className={cache.lastHit ? 'text-emerald-700' : 'text-rose-700'}>
            {lastKey}: {cache.lastHit ? 'hit' : 'miss'}
            {cache.lastEvicted ? `, evicted ${cache.lastEvicted}` : ''}.{' '}
          </span>
        )}
        Hits {cache.hits}, misses {cache.misses}, hit ratio {(hitRatio(cache) * 100).toFixed(0)}%,
        average read {averageLatency(cache).toFixed(1)} ms.
      </p>
    </DemoFrame>
  );
}
