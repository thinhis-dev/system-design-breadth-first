// The demos that MDX may name in <Demo name="...">. The content check reads this list.
export const DEMO_NAMES = [
  'load-balancer',
  'cache',
  'consistent-hashing',
  'replication-lag',
  'queue-backpressure',
] as const;

export type DemoName = (typeof DEMO_NAMES)[number];
