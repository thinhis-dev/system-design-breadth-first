import { hashString } from './load-balancer-sim.ts';

export const RING_SIZE = 2 ** 32;

export type RingPoint = { position: number; node: string };

/** Places each node on the ring `vnodes` times. */
export function buildRing(nodes: string[], vnodes: number): RingPoint[] {
  return nodes
    .flatMap((node) =>
      Array.from({ length: vnodes }, (_, i) => ({ position: hashString(`${node}#${i}`), node })),
    )
    .sort((a, b) => a.position - b.position);
}

/** The first ring point clockwise from the key's position owns the key. */
export function ownerOnRing(ring: RingPoint[], key: string): string {
  const position = hashString(key);
  return (ring.find((p) => p.position >= position) ?? ring[0]).node;
}

export function assignRing(keys: string[], nodes: string[], vnodes: number): Map<string, string> {
  const ring = buildRing(nodes, vnodes);
  return new Map(keys.map((key) => [key, ownerOnRing(ring, key)]));
}

export function assignModulo(keys: string[], nodes: string[]): Map<string, string> {
  return new Map(keys.map((key) => [key, nodes[hashString(key) % nodes.length]]));
}

export function countMoved(before: Map<string, string>, after: Map<string, string>): number {
  let moved = 0;
  for (const [key, node] of before) if (after.get(key) !== node) moved++;
  return moved;
}

/** Keys per node, to show how even the spread is. */
export function loadPerNode(
  assignment: Map<string, string>,
  nodes: string[],
): Record<string, number> {
  const load = Object.fromEntries(nodes.map((n) => [n, 0]));
  for (const node of assignment.values()) load[node]++;
  return load;
}
