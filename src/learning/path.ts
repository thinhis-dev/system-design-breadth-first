import type { Level, Tier } from '../content/schema.ts';

export type PathId = 'breadth' | 'detail' | 'deep';
export const PATHS: PathId[] = ['breadth', 'detail', 'deep'];

export type Visibility = {
  /** The layers to show. Empty when an optional topic is not opened on purpose. */
  layers: Level[];
  /** True when the path marks this topic as optional (advanced on the breadth path). */
  optional: boolean;
};

/**
 * The single place for the path rules.
 * - breadth: core shows breadth; advanced is optional, breadth only behind "show anyway".
 * - detail: core shows breadth and detail; advanced shows breadth.
 * - deep: every topic shows all layers.
 */
export function visibleLayers(path: PathId, tier: Tier, showOptional = false): Visibility {
  if (path === 'deep') return { layers: ['breadth', 'detail', 'deep'], optional: false };
  if (path === 'detail') {
    return { layers: tier === 'core' ? ['breadth', 'detail'] : ['breadth'], optional: false };
  }
  if (tier === 'core') return { layers: ['breadth'], optional: false };
  return { layers: showOptional ? ['breadth'] : [], optional: true };
}
