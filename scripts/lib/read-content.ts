// Reads the content folder from disk into raw records. Validation happens in check-rules.ts.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { findDemos, findSections, splitFrontmatter } from '../../src/content/mdx-source.ts';

export type RawDoc = {
  kind: 'topic' | 'case';
  folder: string; // folder name, which must equal the id
  dir: string; // path relative to the content root, for messages
  stageFolder?: string;
  frontmatter: unknown;
  sections: string[];
  demos: string[];
  quiz: unknown;
  vi?: { frontmatter: unknown; sections: string[]; quiz: unknown };
};

export type RawContent = { stages: unknown; sources: unknown; docs: RawDoc[] };

const readYaml = (file: string): unknown =>
  existsSync(file) ? (parse(readFileSync(file, 'utf8')) ?? null) : undefined;

const subdirs = (dir: string): string[] =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
        .map((d) => d.name)
        .sort()
    : [];

function readMdx(file: string) {
  const { data, body } = splitFrontmatter(readFileSync(file, 'utf8'));
  return { frontmatter: data, sections: findSections(body), demos: findDemos(body) };
}

export function readDoc(
  root: string,
  rel: string,
  kind: RawDoc['kind'],
  stageFolder?: string,
): RawDoc {
  const dir = join(root, rel);
  const en = existsSync(join(dir, 'en.mdx'))
    ? readMdx(join(dir, 'en.mdx'))
    : { frontmatter: undefined, sections: [], demos: [] };
  const vi = existsSync(join(dir, 'vi.mdx'))
    ? { ...readMdx(join(dir, 'vi.mdx')), quiz: readYaml(join(dir, 'quiz.vi.yaml')) }
    : undefined;
  return {
    kind,
    folder: rel.split('/').pop()!,
    dir: rel,
    stageFolder,
    ...en,
    quiz: readYaml(join(dir, 'quiz.en.yaml')),
    vi,
  };
}

export function readContent(root: string): RawContent {
  const docs: RawDoc[] = [];
  for (const stage of subdirs(join(root, 'topics'))) {
    for (const topic of subdirs(join(root, 'topics', stage))) {
      docs.push(readDoc(root, `topics/${stage}/${topic}`, 'topic', stage));
    }
  }
  for (const id of subdirs(join(root, 'case-studies'))) {
    docs.push(readDoc(root, `case-studies/${id}`, 'case'));
  }
  return {
    stages: readYaml(join(root, 'stages.yaml')),
    sources: readYaml(join(root, 'sources.yaml')),
    docs,
  };
}
