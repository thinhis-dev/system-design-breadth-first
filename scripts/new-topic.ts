// Usage: npm run new-topic <stage-folder> <topic-id> ["Topic title"]
import { resolve } from 'node:path';
import { createTopic } from './lib/create-topic.ts';

const [stage, id, title] = process.argv.slice(2);
if (!stage || !id) {
  console.error('Usage: npm run new-topic <stage-folder> <topic-id> ["Topic title"]');
  process.exit(1);
}
const dir = createTopic(resolve('content'), stage, id, title);
console.log(`Created ${dir}. Fill the frontmatter, then run npm run check:content.`);
