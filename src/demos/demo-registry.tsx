import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { Level } from '../content/schema.ts';
import { isShown, useTopicView } from '../components/sections/topic-view-context.tsx';
import type { DemoName } from './demo-names.ts';

/** Demo name to a lazy component. Names must match demo-names.ts. */
export const demoRegistry: Record<DemoName, LazyExoticComponent<ComponentType>> = {
  'load-balancer': lazy(() => import('./load-balancer-demo.tsx')),
  cache: lazy(() => import('./cache-demo.tsx')),
  'consistent-hashing': lazy(() => import('./consistent-hashing-demo.tsx')),
  'replication-lag': lazy(() => import('./replication-lag-demo.tsx')),
  'queue-backpressure': lazy(() => import('./queue-backpressure-demo.tsx')),
};

/** `<Demo name="load-balancer" />` in MDX. */
export function Demo({ name, level = 'breadth' }: { name: DemoName; level?: Level }) {
  const view = useTopicView();
  const Component = demoRegistry[name];
  if (!Component || !isShown(view, level, null)) return null;
  return (
    <Suspense fallback={<div className="my-4 h-40 animate-pulse rounded-lg bg-slate-100" />}>
      <Component />
    </Suspense>
  );
}
