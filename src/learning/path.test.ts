import { describe, expect, it } from 'vitest';
import { visibleLayers } from './path.ts';

describe('visibleLayers', () => {
  it.each([
    ['breadth', 'core', false, ['breadth'], false],
    ['breadth', 'advanced', false, [], true],
    ['breadth', 'advanced', true, ['breadth'], true],
    ['detail', 'core', false, ['breadth', 'detail'], false],
    ['detail', 'advanced', false, ['breadth'], false],
    ['detail', 'advanced', true, ['breadth'], false],
    ['deep', 'core', false, ['breadth', 'detail', 'deep'], false],
    ['deep', 'advanced', false, ['breadth', 'detail', 'deep'], false],
    ['deep', 'advanced', true, ['breadth', 'detail', 'deep'], false],
  ] as const)('%s path, %s topic, show anyway %s', (path, tier, show, layers, optional) => {
    expect(visibleLayers(path, tier, show)).toEqual({ layers, optional });
  });
});
