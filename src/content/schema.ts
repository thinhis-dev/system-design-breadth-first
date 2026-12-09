import { z } from 'zod';

export const LEVELS = ['breadth', 'detail', 'deep'] as const;
export const TIERS = ['core', 'advanced'] as const;
export const LOCALES = ['en', 'vi'] as const;

export type Level = (typeof LEVELS)[number];
export type Tier = (typeof TIERS)[number];
export type Locale = (typeof LOCALES)[number];

const kebabId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case');
const idList = z.array(kebabId).default([]);

export const stageSchema = z
  .object({
    id: kebabId,
    order: z.number().int().positive(),
    short: z.string().min(1),
    title: z.string().min(1),
    symptom: z.string().min(1),
    groups: z
      .array(
        z.object({
          title: z.string().min(1),
          from: z.number().int().positive(),
          to: z.number().int().positive(),
        }),
      )
      .optional(),
  })
  .strict();
export const stagesFileSchema = z.array(stageSchema).min(1);

export const sourceSchema = z
  .object({
    id: kebabId,
    title: z.string().min(1),
    url: z.url(),
    license: z.string().min(1),
    use: z.enum(['adapt', 'cite']),
    access: z.enum(['free', 'paywall']),
  })
  .strict();
export const sourcesFileSchema = z.array(sourceSchema).min(1);

export const topicFrontmatterSchema = z
  .object({
    id: kebabId,
    title: z.string().min(1),
    stage: kebabId,
    order: z.number().int().positive(),
    tier: z.enum(TIERS),
    summary: z.string().min(1),
    prerequisites: idList,
    related: idList,
    keywords: z.array(z.string().min(1)).default([]),
    sources: z.array(kebabId).min(2, 'needs at least two sources'),
    lab: z.string().optional(),
  })
  .strict();

export const caseFrontmatterSchema = z
  .object({
    id: kebabId,
    title: z.string().min(1),
    order: z.number().int().nonnegative(),
    summary: z.string().min(1),
    uses: z.array(kebabId).min(1),
    sources: z.array(kebabId).min(2, 'needs at least two sources'),
  })
  .strict();

const optionSchema = z
  .object({
    text: z.string().min(1),
    correct: z.boolean().default(false),
    why: z.string().min(1),
  })
  .strict();

export const questionSchema = z
  .object({
    id: kebabId,
    kind: z.enum(['diagnostic', 'check']),
    type: z.enum(['mcq', 'scenario']),
    level: z.enum(LEVELS),
    section: kebabId,
    prompt: z.string().min(1),
    scenario: z.string().min(1).optional(),
    options: z.array(optionSchema).min(2),
  })
  .strict()
  .refine((q) => q.options.filter((o) => o.correct).length === 1, {
    message: 'needs exactly one correct option',
  })
  .refine((q) => q.type !== 'scenario' || q.scenario, {
    message: 'a scenario question needs a scenario',
  });
export const quizFileSchema = z.array(questionSchema);

export type Stage = z.infer<typeof stageSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type TopicFrontmatter = z.infer<typeof topicFrontmatterSchema>;
export type CaseFrontmatter = z.infer<typeof caseFrontmatterSchema>;
export type Question = z.infer<typeof questionSchema>;

/** What the build extracts from an MDX file without loading its body. */
export type SourceFacts = { sections: string[]; demos: string[] };
export type TopicMeta = TopicFrontmatter & SourceFacts;
export type CaseMeta = CaseFrontmatter & SourceFacts;
