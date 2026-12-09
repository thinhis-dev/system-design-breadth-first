/** An LRU cache: the most recently used key is last. */
export type CacheState = {
  capacity: number;
  keys: string[];
  hits: number;
  misses: number;
  lastEvicted: string | null;
  lastHit: boolean | null;
};

export const CACHE_LATENCY_MS = 1;
export const DB_LATENCY_MS = 50;

export function createCache(capacity: number): CacheState {
  return { capacity, keys: [], hits: 0, misses: 0, lastEvicted: null, lastHit: null };
}

/** Reads a key through the cache (cache-aside). A miss loads it and may evict the LRU key. */
export function readKey(state: CacheState, key: string): CacheState {
  const hit = state.keys.includes(key);
  const rest = state.keys.filter((k) => k !== key);
  let lastEvicted: string | null = null;
  if (!hit && rest.length >= state.capacity) lastEvicted = rest.shift() ?? null;
  return {
    ...state,
    keys: [...rest, key],
    hits: state.hits + (hit ? 1 : 0),
    misses: state.misses + (hit ? 0 : 1),
    lastEvicted,
    lastHit: hit,
  };
}

export function hitRatio(state: CacheState): number {
  const total = state.hits + state.misses;
  return total === 0 ? 0 : state.hits / total;
}

/** Average read latency for the reads so far. */
export function averageLatency(state: CacheState): number {
  const total = state.hits + state.misses;
  if (total === 0) return 0;
  return (
    (state.hits * CACHE_LATENCY_MS + state.misses * (CACHE_LATENCY_MS + DB_LATENCY_MS)) / total
  );
}
