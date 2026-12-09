export type Algorithm = 'round-robin' | 'least-connections' | 'ip-hash';

export type LbServer = {
  id: number;
  /** Whether the server really works. */
  up: boolean;
  /** Whether the load balancer believes it works (updated by the health check). */
  healthy: boolean;
  /** Requests this server finishes per tick. */
  speed: number;
  /** Requests waiting or in progress. */
  active: number;
  served: number;
};

export type LbState = { servers: LbServer[]; cursor: number; failed: number; tick: number };

export function createLb(speeds: number[]): LbState {
  return {
    servers: speeds.map((speed, id) => ({
      id,
      up: true,
      healthy: true,
      speed,
      active: 0,
      served: 0,
    })),
    cursor: 0,
    failed: 0,
    tick: 0,
  };
}

export function hashString(text: string): number {
  // FNV-1a, 32 bit
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** The index of the server that gets the next request, or null when none is healthy. */
export function pickServer(state: LbState, algorithm: Algorithm, clientId: string): number | null {
  const healthy = state.servers.filter((s) => s.healthy);
  if (healthy.length === 0) return null;
  switch (algorithm) {
    case 'round-robin': {
      const n = state.servers.length;
      for (let step = 0; step < n; step++) {
        const index = (state.cursor + step) % n;
        if (state.servers[index].healthy) return index;
      }
      return null;
    }
    case 'least-connections':
      return healthy.reduce((best, s) => (s.active < best.active ? s : best)).id;
    case 'ip-hash':
      return healthy[hashString(clientId) % healthy.length].id;
  }
}

/** Sends one request. A request to a server that is down but still marked healthy fails. */
export function sendRequest(state: LbState, algorithm: Algorithm, clientId: string): LbState {
  const index = pickServer(state, algorithm, clientId);
  if (index === null) return { ...state, failed: state.failed + 1 };
  const cursor = algorithm === 'round-robin' ? (index + 1) % state.servers.length : state.cursor;
  const target = state.servers[index];
  if (!target.up) return { ...state, cursor, failed: state.failed + 1 };
  const servers = state.servers.map((s) => (s.id === index ? { ...s, active: s.active + 1 } : s));
  return { ...state, servers, cursor };
}

/** One time step: each working server finishes up to `speed` requests. */
export function tick(state: LbState): LbState {
  const servers = state.servers.map((s) => {
    if (!s.up) return s;
    const done = Math.min(s.active, s.speed);
    return { ...s, active: s.active - done, served: s.served + done };
  });
  return { ...state, servers, tick: state.tick + 1 };
}

/** The health check copies the real state into the load balancer's view. */
export function healthCheck(state: LbState): LbState {
  return { ...state, servers: state.servers.map((s) => ({ ...s, healthy: s.up })) };
}

export function setUp(state: LbState, index: number, up: boolean): LbState {
  // A dead server drops the requests it held.
  return {
    ...state,
    servers: state.servers.map((s) =>
      s.id === index ? { ...s, up, active: up ? s.active : 0 } : s,
    ),
  };
}
