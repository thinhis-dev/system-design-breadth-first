import { cpSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkContent, findCycle } from './lib/check-rules.ts';
import { createTopic } from './lib/create-topic.ts';
import { readContent } from './lib/read-content.ts';

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sd-content-'));
  for (const file of ['stages.yaml', 'sources.yaml', '_template']) {
    cpSync(join('content', file), join(root, file), { recursive: true });
  }
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const errorsFor = () => checkContent(readContent(root)).errors;
const edit = (file: string, from: string, to: string) =>
  writeFileSync(file, readFileSync(file, 'utf8').replace(from, to));

describe('check-content', () => {
  it('passes on a topic made from the template', () => {
    createTopic(root, 's01-fundamentals', 'sample-topic', 'Sample topic');
    expect(errorsFor()).toEqual([]);
  });

  it('fails on an unknown source id', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(join(dir, 'en.mdx'), 'sources: [primer,', 'sources: [no-such-source,');
    expect(errorsFor()).toContainEqual(
      expect.stringContaining('unknown source id "no-such-source"'),
    );
  });

  it('fails when the quiz is missing or too short', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    rmSync(join(dir, 'quiz.en.yaml'));
    expect(errorsFor()).toContainEqual(expect.stringContaining('quiz.en.yaml is missing'));
    writeFileSync(join(dir, 'quiz.en.yaml'), '[]\n');
    expect(errorsFor()).toContainEqual(expect.stringContaining('breadth diagnostic questions'));
  });

  it('fails when the folder name differs from the id', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(join(dir, 'en.mdx'), 'id: sample-topic', 'id: other-topic');
    expect(errorsFor()).toContainEqual(expect.stringContaining('differs from the folder name'));
  });

  it('fails on an unknown prerequisite and a quiz section the body lacks', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(join(dir, 'en.mdx'), 'prerequisites: []', 'prerequisites: [ghost-topic]');
    edit(join(dir, 'quiz.en.yaml'), 'section: problem', 'section: nowhere');
    const errors = errorsFor();
    expect(errors).toContainEqual(expect.stringContaining('unknown topic id "ghost-topic"'));
    expect(errors).toContainEqual(expect.stringContaining('section "nowhere"'));
  });

  it('fails when no source is free', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(
      join(dir, 'en.mdx'),
      'sources: [primer, wiki-client-server-model]',
      'sources: [ddia, alex-xu-vol1]',
    );
    expect(errorsFor()).toContainEqual(expect.stringContaining('access: free'));
  });

  it('fails on an unknown demo and on vi quiz ids that differ', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(join(dir, 'en.mdx'), '<References', '<Demo name="nope" />\n\n<References');
    cpSync(join(dir, 'en.mdx'), join(dir, 'vi.mdx'));
    writeFileSync(join(dir, 'quiz.vi.yaml'), '[]\n');
    const errors = errorsFor();
    expect(errors).toContainEqual(expect.stringContaining('unknown demo "nope"'));
    expect(errors).toContainEqual(expect.stringContaining('quiz ids differ between en and vi'));
  });

  it('reports unknown topic links as warnings in allow-pending mode', () => {
    const dir = createTopic(root, 's01-fundamentals', 'sample-topic');
    edit(join(dir, 'en.mdx'), 'related: []', 'related: [later-topic]');
    const result = checkContent(readContent(root), { allowPending: true });
    expect(result.errors).toEqual([]);
    expect(result.warnings).toContainEqual(expect.stringContaining('"later-topic"'));
  });

  it('fails on a prerequisite cycle', () => {
    const a = createTopic(root, 's01-fundamentals', 'topic-a');
    const b = createTopic(root, 's01-fundamentals', 'topic-b');
    edit(join(a, 'en.mdx'), 'prerequisites: []', 'prerequisites: [topic-b]');
    edit(join(b, 'en.mdx'), 'prerequisites: []', 'prerequisites: [topic-a]');
    expect(errorsFor()).toContainEqual(expect.stringContaining('cycle'));
  });
});

describe('findCycle', () => {
  it('returns null for a DAG and the loop for a cycle', () => {
    expect(
      findCycle(
        new Map([
          ['a', ['b']],
          ['b', ['c']],
          ['c', []],
        ]),
      ),
    ).toBeNull();
    expect(
      findCycle(
        new Map([
          ['a', ['b']],
          ['b', ['c']],
          ['c', ['a']],
        ]),
      ),
    ).toEqual(['a', 'b', 'c', 'a']);
  });
});
