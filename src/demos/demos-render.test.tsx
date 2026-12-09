import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '../i18n/use-locale.tsx';
import CacheDemo from './cache-demo.tsx';
import ConsistentHashingDemo from './consistent-hashing-demo.tsx';
import { demoRegistry } from './demo-registry.tsx';
import { DEMO_NAMES } from './demo-names.ts';
import LoadBalancerDemo from './load-balancer-demo.tsx';
import QueueBackpressureDemo from './queue-backpressure-demo.tsx';
import ReplicationLagDemo from './replication-lag-demo.tsx';

afterEach(cleanup);

describe('demos', () => {
  it('registers every demo name', () => {
    expect(Object.keys(demoRegistry).sort()).toEqual([...DEMO_NAMES].sort());
  });

  it.each([
    ['load-balancer', LoadBalancerDemo],
    ['cache', CacheDemo],
    ['consistent-hashing', ConsistentHashingDemo],
    ['replication-lag', ReplicationLagDemo],
    ['queue-backpressure', QueueBackpressureDemo],
  ])('%s renders without console errors', (_, Demo) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <LocaleProvider>
        <Demo />
      </LocaleProvider>,
    );
    expect(screen.getByText('What to notice', { exact: false })).toBeTruthy();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
