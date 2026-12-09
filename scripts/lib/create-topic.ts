import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TEMPLATE_FILES = ['en.mdx', 'quiz.en.yaml'];

const titleFromId = (id: string) => id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Copies the template into topics/<stage>/<id>/ and returns the new folder. */
export function createTopic(
  root: string,
  stage: string,
  id: string,
  title = titleFromId(id),
): string {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error(`id "${id}" must be kebab-case`);
  const stageDir = join(root, 'topics', stage);
  const dir = join(stageDir, id);
  if (existsSync(dir)) throw new Error(`${dir} already exists`);
  const order = existsSync(stageDir) ? readdirSync(stageDir).length + 1 : 1;
  mkdirSync(dir, { recursive: true });
  for (const file of TEMPLATE_FILES) {
    const text = readFileSync(join(root, '_template', file), 'utf8')
      .replaceAll('__ID__', id)
      .replaceAll('__TITLE__', title)
      .replaceAll('__STAGE__', stage)
      .replaceAll('__ORDER__', String(order));
    writeFileSync(join(dir, file), text);
  }
  return dir;
}
