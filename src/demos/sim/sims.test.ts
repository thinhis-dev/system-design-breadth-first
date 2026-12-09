import { describe, expect, it } from 'vitest';
import { averageLatency, createCache, hitRatio, readKey } from './cache-sim.ts';
import { assignModulo, assignRing, countMoved } from './consistent-hashing-sim.ts';
import {
  createLb,
  healthCheck,
  pickServer,
  sendRequest,
  setUp,
  tick,
} from './load-balancer-sim.ts';
import { emptyQueue, step } from './queue-sim.ts';
import { followerValue, readValue } from './replication-lag-sim.ts';

describe('load balancer sim', () => {
  it('round robin over three servers gives the order 1, 2, 3, 1', () => {
    let state = createLb([3, 3, 3]);
    const order: number[] = [];
    for (let i = 0; i < 4; i++) {
      order.push(pickServer(state, 'round-robin', 'c')! + 1);
      state = sendRequest(state, 'round-robin', 'c');
    }
    expect(order).toEqual([1, 2, 3, 1]);
  });

  it('round robin piles a queue on a slow server, least connections does not', () => {
    const run = (algorithm: 'round-robin' | 'least-connections') => {
      let state = createLb([3, 3, 1]);
      for (let t = 0; t < 10; t++) {
        for (let r = 0; r < 6; r++) state = sendRequest(state, algorithm, `client-${r}`);
        state = tick(state);
      }
      return state.servers[2].active;
    };
    expect(run('round-robin')).toBeGreaterThan(5);
    expect(run('least-connections')).toBeLessThanOrEqual(2);
  });

  it('sends requests to a dead server until the health check removes it', () => {
    let state = setUp(createLb([3, 3, 3]), 1, false);
    for (let i = 0; i < 3; i++) state = sendRequest(state, 'round-robin', 'c');
    expect(state.failed).toBe(1);
    state = healthCheck(state);
    for (let i = 0; i < 6; i++) state = sendRequest(state, 'round-robin', 'c');
    expect(state.failed).toBe(1);
  });

  it('ip hash keeps one client on one server', () => {
    const state = createLb([3, 3, 3]);
    const first = pickServer(state, 'ip-hash', '10.0.0.7');
    expect(pickServer(sendRequest(state, 'ip-hash', '10.0.0.7'), 'ip-hash', '10.0.0.7')).toBe(
      first,
    );
  });
});

describe('cache sim', () => {
  it('hits, misses and evicts the least recently used key', () => {
    let cache = createCache(2);
    for (const key of ['a', 'b', 'a', 'c']) cache = readKey(cache, key);
    expect(cache.lastEvicted).toBe('b');
    expect(cache.keys).toEqual(['a', 'c']);
    expect([cache.hits, cache.misses]).toEqual([1, 3]);
    expect(hitRatio(cache)).toBe(0.25);
    expect(averageLatency(cache)).toBeCloseTo((1 + 3 * 51) / 4);
  });
});

describe('consistent hashing sim', () => {
  const keys = Array.from({ length: 2000 }, (_, i) => `key-${i}`);
  const three = ['A', 'B', 'C'];
  const four = ['A', 'B', 'C', 'D'];

  it('moves far fewer keys than hash mod N when a node joins', () => {
    const ringMoved = countMoved(assignRing(keys, three, 100), assignRing(keys, four, 100));
    const modMoved = countMoved(assignModulo(keys, three), assignModulo(keys, four));
    expect(ringMoved).toBeLessThan(keys.length * 0.35);
    expect(modMoved).toBeGreaterThan(keys.length * 0.6);
  });

  it('only moves keys to the new node', () => {
    const before = assignRing(keys, three, 50);
    const after = assignRing(keys, four, 50);
    for (const [key, node] of before) if (after.get(key) !== node) expect(after.get(key)).toBe('D');
  });
});

describe('replication lag sim', () => {
  const writes = [{ value: 'v2', at: 10 }];

  it('a follower shows the old value until the lag passes', () => {
    expect(followerValue(writes, 3, 12, 'v1')).toBe('v1');
    expect(followerValue(writes, 3, 13, 'v1')).toBe('v2');
  });

  it('reading from the leader after a write fixes the stale read', () => {
    expect(readValue('any-follower', writes, 3, 11, 'v1')).toMatchObject({
      value: 'v1',
      stale: true,
    });
    expect(readValue('leader-after-write', writes, 3, 11, 'v1')).toMatchObject({
      source: 'leader',
      value: 'v2',
      stale: false,
    });
  });
});

describe('queue sim', () => {
  it('grows when producers outrun consumers, and drains otherwise', () => {
    const config = { producerRate: 5, consumers: 2, consumerSpeed: 2, capacity: null };
    let state = emptyQueue();
    for (let i = 0; i < 10; i++) state = step(state, config);
    expect(state.depth).toBe(10);
    for (let i = 0; i < 10; i++) state = step(state, { ...config, consumers: 4 });
    expect(state.depth).toBe(0);
  });

  it('a bounded queue rejects work instead of growing', () => {
    const config = { producerRate: 5, consumers: 1, consumerSpeed: 2, capacity: 6 };
    let state = emptyQueue();
    for (let i = 0; i < 10; i++) state = step(state, config);
    expect(state.depth).toBeLessThanOrEqual(6);
    expect(state.rejected).toBeGreaterThan(0);
  });
});
