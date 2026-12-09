// Content rules. Pure: takes raw content, returns a list of error messages.
import type { ZodType } from 'zod';
import { DEMO_NAMES } from '../../src/demos/demo-names.ts';
import {
  caseFrontmatterSchema,
  quizFileSchema,
  sourcesFileSchema,
  stagesFileSchema,
  topicFrontmatterSchema,
  type Question,
  type Source,
} from '../../src/content/schema.ts';
import type { RawContent, RawDoc } from './read-content.ts';

export const MIN_BREADTH_DIAGNOSTIC = 2;
export const MIN_BREADTH_CHECK = 2;
export const MIN_CASE_QUESTIONS = 2;

type Parsed<T> = { ok: true; value: T } | { ok: false };

function check<T>(schema: ZodType<T>, data: unknown, where: string, errors: string[]): Parsed<T> {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, value: result.data };
  for (const issue of result.error.issues) {
    errors.push(`${where}: ${issue.path.join('.') || '(root)'} ${issue.message}`);
  }
  return { ok: false };
}

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  return [...new Set(ids.filter((id) => seen.has(id) || !seen.add(id)))];
}

/** Returns one cycle as a list of ids, or null when the graph has none. */
export function findCycle(edges: Map<string, string[]>): string[] | null {
  const state = new Map<string, 'open' | 'done'>();
  const stack: string[] = [];
  const visit = (id: string): string[] | null => {
    if (state.get(id) === 'done') return null;
    if (state.get(id) === 'open') return [...stack.slice(stack.indexOf(id)), id];
    state.set(id, 'open');
    stack.push(id);
    for (const next of edges.get(id) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(id, 'done');
    return null;
  };
  for (const id of edges.keys()) {
    const cycle = visit(id);
    if (cycle) return cycle;
  }
  return null;
}

function checkQuiz(doc: RawDoc, questions: Question[], errors: string[]) {
  for (const q of questions) {
    if (!doc.sections.includes(q.section)) {
      errors.push(
        `${doc.dir}: question ${q.id} points at section "${q.section}", which the MDX body does not have`,
      );
    }
  }
  if (doc.kind === 'case') {
    if (questions.length < MIN_CASE_QUESTIONS) {
      errors.push(`${doc.dir}: needs at least ${MIN_CASE_QUESTIONS} quiz questions`);
    }
    return;
  }
  const breadth = questions.filter((q) => q.level === 'breadth');
  const diagnostic = breadth.filter((q) => q.kind === 'diagnostic').length;
  const checks = breadth.filter((q) => q.kind === 'check').length;
  if (diagnostic < MIN_BREADTH_DIAGNOSTIC) {
    errors.push(
      `${doc.dir}: needs at least ${MIN_BREADTH_DIAGNOSTIC} breadth diagnostic questions (has ${diagnostic})`,
    );
  }
  if (checks < MIN_BREADTH_CHECK) {
    errors.push(
      `${doc.dir}: needs at least ${MIN_BREADTH_CHECK} breadth check questions (has ${checks})`,
    );
  }
}

export type CheckResult = { errors: string[]; warnings: string[] };

/**
 * Checks all content. With `allowPending`, links to topics that are not written yet
 * (prerequisites, related, uses) are warnings instead of errors.
 */
export function checkContent(content: RawContent, { allowPending = false } = {}): CheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const pending = allowPending ? warnings : errors;

  const stages = check(stagesFileSchema, content.stages, 'stages.yaml', errors);
  const sources = check(sourcesFileSchema, content.sources, 'sources.yaml', errors);
  const stageIds = new Set(stages.ok ? stages.value.map((s) => s.id) : []);
  const sourceById = new Map<string, Source>(sources.ok ? sources.value.map((s) => [s.id, s]) : []);
  if (stages.ok)
    for (const id of duplicates(stages.value.map((s) => s.id)))
      errors.push(`stages.yaml: duplicate id ${id}`);
  if (sources.ok)
    for (const id of duplicates(sources.value.map((s) => s.id)))
      errors.push(`sources.yaml: duplicate id ${id}`);

  const topics = new Map<string, { prerequisites: string[]; related: string[]; dir: string }>();
  const cases: { uses: string[]; dir: string }[] = [];
  const questionIds: string[] = [];

  for (const doc of content.docs) {
    const fm =
      doc.kind === 'topic'
        ? check(topicFrontmatterSchema, doc.frontmatter, `${doc.dir}/en.mdx`, errors)
        : check(caseFrontmatterSchema, doc.frontmatter, `${doc.dir}/en.mdx`, errors);
    const quiz =
      doc.quiz === undefined
        ? (errors.push(`${doc.dir}: quiz.en.yaml is missing`), { ok: false as const })
        : check(quizFileSchema, doc.quiz, `${doc.dir}/quiz.en.yaml`, errors);

    if (quiz.ok) {
      questionIds.push(...quiz.value.map((q) => q.id));
      checkQuiz(doc, quiz.value, errors);
    }
    for (const demo of doc.demos) {
      if (!(DEMO_NAMES as readonly string[]).includes(demo)) {
        errors.push(`${doc.dir}: unknown demo "${demo}"`);
      }
    }

    if (doc.vi) {
      const viQuiz = check(quizFileSchema, doc.vi.quiz ?? [], `${doc.dir}/quiz.vi.yaml`, errors);
      if (quiz.ok && viQuiz.ok) {
        const en = quiz.value
          .map((q) => q.id)
          .sort()
          .join(',');
        const vi = viQuiz.value
          .map((q) => q.id)
          .sort()
          .join(',');
        if (en !== vi) errors.push(`${doc.dir}: quiz ids differ between en and vi`);
      }
      if ([...doc.sections].sort().join(',') !== [...doc.vi.sections].sort().join(',')) {
        errors.push(`${doc.dir}: section ids differ between en.mdx and vi.mdx`);
      }
    }

    if (!fm.ok) continue;
    const meta = fm.value;
    if (meta.id !== doc.folder)
      errors.push(`${doc.dir}: id "${meta.id}" differs from the folder name`);

    for (const id of meta.sources) {
      if (!sourceById.has(id)) errors.push(`${doc.dir}: unknown source id "${id}"`);
    }
    if (!meta.sources.some((id) => sourceById.get(id)?.access === 'free')) {
      errors.push(`${doc.dir}: needs at least one source with access: free`);
    }

    if ('stage' in meta) {
      if (!stageIds.has(meta.stage)) errors.push(`${doc.dir}: unknown stage "${meta.stage}"`);
      if (meta.stage !== doc.stageFolder)
        errors.push(`${doc.dir}: stage "${meta.stage}" differs from the stage folder`);
      if (topics.has(meta.id)) errors.push(`${doc.dir}: duplicate topic id "${meta.id}"`);
      topics.set(meta.id, {
        prerequisites: meta.prerequisites,
        related: meta.related,
        dir: doc.dir,
      });
    } else {
      cases.push({ uses: meta.uses, dir: doc.dir });
    }
  }

  for (const id of duplicates(questionIds)) errors.push(`quiz: duplicate question id "${id}"`);

  for (const [id, topic] of topics) {
    for (const field of ['prerequisites', 'related'] as const) {
      for (const ref of topic[field]) {
        if (!topics.has(ref)) pending.push(`${topic.dir}: unknown topic id "${ref}" in ${field}`);
        if (ref === id) errors.push(`${topic.dir}: lists itself in ${field}`);
      }
    }
  }
  for (const c of cases) {
    for (const ref of c.uses)
      if (!topics.has(ref)) pending.push(`${c.dir}: unknown topic id "${ref}" in uses`);
  }

  const cycle = findCycle(new Map([...topics].map(([id, t]) => [id, t.prerequisites])));
  if (cycle) errors.push(`prerequisites: cycle ${cycle.join(' -> ')}`);

  return { errors, warnings };
}
