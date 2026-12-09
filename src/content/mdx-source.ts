// Pure helpers that read facts from MDX source text. Shared by the Vite content
// plugin (build time) and the content check script, so both see the same facts.
import { parse } from 'yaml';

/** Section component name to the section id that quiz questions point at. */
export const SECTION_IDS: Record<string, string> = {
  Problem: 'problem',
  Solution: 'solution',
  Keywords: 'keywords',
  Cost: 'cost',
  TradeOffs: 'trade-offs',
  GoDeeper: 'go-deeper',
  References: 'references',
  Requirements: 'requirements',
  Estimation: 'estimation',
  HighLevelDesign: 'high-level-design',
  BuildingBlocks: 'building-blocks',
  HardPart: 'hard-part',
  AtTenX: 'at-ten-x',
};

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

export function splitFrontmatter(source: string): { data: unknown; body: string } {
  const match = FRONTMATTER.exec(source);
  if (!match) return { data: undefined, body: source };
  return { data: parse(match[1]), body: source.slice(match[0].length) };
}

export function findSections(body: string): string[] {
  const found = new Set<string>();
  for (const [, name] of body.matchAll(/<([A-Z][A-Za-z]*)\b/g)) {
    const id = SECTION_IDS[name];
    if (id) found.add(id);
  }
  return [...found];
}

export function findDemos(body: string): string[] {
  return [...body.matchAll(/<Demo\s+name=["']([^"']+)["']/g)].map((m) => m[1]);
}
