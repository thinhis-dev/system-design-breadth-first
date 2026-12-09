// The browser-side content index. Metadata is eager (small, built from frontmatter by the
// content plugin). MDX bodies and quizzes are lazy, one chunk per file.
import type { MDXContent } from 'mdx/types';
import type { CaseMeta, Locale, Question, Source, Stage, TopicMeta } from './schema.ts';
import stagesData from '../../content/stages.yaml';
import sourcesData from '../../content/sources.yaml';

type Loader<T> = () => Promise<T>;

const topicMetaFiles = import.meta.glob<TopicMeta>('../../content/topics/*/*/en.mdx', {
  query: '?meta',
  import: 'default',
  eager: true,
});
const caseMetaFiles = import.meta.glob<CaseMeta>('../../content/case-studies/*/en.mdx', {
  query: '?meta',
  import: 'default',
  eager: true,
});
const bodyFiles = import.meta.glob<MDXContent>(
  ['../../content/topics/*/*/*.mdx', '../../content/case-studies/*/*.mdx'],
  { import: 'default' },
);
const quizFiles = import.meta.glob<Question[]>(
  ['../../content/topics/*/*/quiz.*.yaml', '../../content/case-studies/*/quiz.*.yaml'],
  { import: 'default' },
);

const dirOf = (file: string) => file.slice(0, file.lastIndexOf('/'));

export const stages: Stage[] = [...(stagesData as Stage[])].sort((a, b) => a.order - b.order);
const stageOrder = new Map(stages.map((s) => [s.id, s.order]));

export const sources = new Map<string, Source>((sourcesData as Source[]).map((s) => [s.id, s]));

const topicDirs = new Map<string, string>();
const caseDirs = new Map<string, string>();

/** All topics in story order: by stage, then by order inside the stage. */
export const topics: TopicMeta[] = Object.entries(topicMetaFiles)
  .map(([file, meta]) => (topicDirs.set(meta.id, dirOf(file)), meta))
  .sort(
    (a, b) =>
      (stageOrder.get(a.stage) ?? 99) - (stageOrder.get(b.stage) ?? 99) || a.order - b.order,
  );
export const topicById = new Map(topics.map((t) => [t.id, t]));

export const cases: CaseMeta[] = Object.entries(caseMetaFiles)
  .map(([file, meta]) => (caseDirs.set(meta.id, dirOf(file)), meta))
  .sort((a, b) => a.order - b.order);
export const caseById = new Map(cases.map((c) => [c.id, c]));

/** The capstone case study that retells the whole story. The home page links to it. */
export const CAPSTONE_ID = 'scale-to-millions';

/** Case studies that use a topic, the reverse of a case study's `uses`. */
export function casesUsing(topicId: string): CaseMeta[] {
  return cases.filter((c) => c.uses.includes(topicId));
}

export function topicsOfStage(stageId: string): TopicMeta[] {
  return topics.filter((t) => t.stage === stageId);
}

const dirFor = (kind: 'topic' | 'case', id: string) =>
  (kind === 'topic' ? topicDirs : caseDirs).get(id);

/** Loads a body in the wanted locale, falling back to English. */
export async function loadBody(
  kind: 'topic' | 'case',
  id: string,
  locale: Locale,
): Promise<{ Body: MDXContent; locale: Locale }> {
  const dir = dirFor(kind, id);
  const localized = bodyFiles[`${dir}/${locale}.mdx`];
  if (localized) return { Body: await localized(), locale };
  const english = bodyFiles[`${dir}/en.mdx`];
  if (!english) throw new Error(`No content for ${kind} "${id}"`);
  return { Body: await english(), locale: 'en' };
}

export async function loadQuiz(kind: 'topic' | 'case', id: string, locale: Locale): Promise<Question[]> {
  const dir = dirFor(kind, id);
  const loader: Loader<Question[]> | undefined =
    quizFiles[`${dir}/quiz.${locale}.yaml`] ?? quizFiles[`${dir}/quiz.en.yaml`];
  return loader ? ((await loader()) ?? []) : [];
}

export type OwnedQuestion = Question & { owner: { kind: 'topic' | 'case'; id: string; title: string } };

/** Loads the quizzes of the given topics and case studies, for the review page. */
export async function loadQuestionsByIds(questionIds: string[], locale: Locale): Promise<OwnedQuestion[]> {
  const wanted = new Set(questionIds);
  const owners = [
    ...topics.map((t) => ({ kind: 'topic' as const, id: t.id, title: t.title })),
    ...cases.map((c) => ({ kind: 'case' as const, id: c.id, title: c.title })),
  ];
  const all = await Promise.all(
    owners.map(async (owner) =>
      (await loadQuiz(owner.kind, owner.id, locale)).map((q) => ({ ...q, owner })),
    ),
  );
  return all.flat().filter((q) => wanted.has(q.id));
}
