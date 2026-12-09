// Usage: npm run check:content [-- --allow-pending] [content-root]
// --allow-pending: links to topics that are not written yet are warnings, not errors.
import { resolve } from 'node:path';
import { checkContent } from './lib/check-rules.ts';
import { readContent } from './lib/read-content.ts';

const args = process.argv.slice(2);
const allowPending = args.includes('--allow-pending');
const root = resolve(args.find((a) => !a.startsWith('--')) ?? 'content');
const content = readContent(root);
const { errors, warnings } = checkContent(content, { allowPending });
const topics = content.docs.filter((d) => d.kind === 'topic').length;
const cases = content.docs.length - topics;

for (const warning of warnings) console.warn(`! ${warning}`);
if (errors.length > 0) {
  for (const error of errors) console.error(`x ${error}`);
  console.error(`\ncheck:content failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(
  `check:content passed: ${topics} topics, ${cases} case studies` +
    (warnings.length ? `, ${warnings.length} pending link(s).` : '.'),
);
