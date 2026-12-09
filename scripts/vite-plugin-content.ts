// Build-time content loading:
// - `*.mdx?meta` returns only the frontmatter plus section and demo names, so pages
//   that list topics never load MDX bodies. The import resolves to a virtual `.meta.js`
//   id, so the MDX plugin never compiles it.
// - `*.yaml` becomes a JSON module.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parse } from 'yaml';
import type { Plugin } from 'vite';
import { findDemos, findSections, splitFrontmatter } from '../src/content/mdx-source.ts';

const META_PREFIX = '\0sd-meta:';
const META_SUFFIX = '.meta.js';

export function contentPlugin(): Plugin {
  return {
    name: 'sd-content',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!source.endsWith('.mdx?meta')) return null;
      const file = source.slice(0, -'?meta'.length);
      const absolute =
        file.startsWith('/') && !importer ? file : resolve(dirname(importer ?? ''), file);
      return `${META_PREFIX}${absolute}${META_SUFFIX}`;
    },
    load(id) {
      if (!id.startsWith(META_PREFIX)) return null;
      const file = id.slice(META_PREFIX.length, -META_SUFFIX.length);
      this.addWatchFile(file);
      const { data, body } = splitFrontmatter(readFileSync(file, 'utf8'));
      const meta = { ...(data as object), sections: findSections(body), demos: findDemos(body) };
      return `export default ${JSON.stringify(meta)};`;
    },
    transform(code, id) {
      if (!/\.ya?ml$/.test(id)) return null;
      return { code: `export default ${JSON.stringify(parse(code) ?? null)};`, map: null };
    },
  };
}
