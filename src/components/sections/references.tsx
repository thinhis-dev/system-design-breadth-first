import { sources } from '../../content/load-content.ts';
import type { Level } from '../../content/schema.ts';
import { SectionFrame } from './section-frame.tsx';
import { useTopicView } from './topic-view-context.tsx';

/** Lists the frontmatter `sources` from the source registry. */
export function References({ level = 'detail' }: { level?: Level }) {
  const { sourceIds } = useTopicView();
  return (
    <SectionFrame id="references" level={level}>
      <ul className="list-disc space-y-1 pl-5">
        {sourceIds.map((id) => {
          const source = sources.get(id);
          if (!source) return null;
          return (
            <li key={id}>
              <a className="link" href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
              {source.access === 'paywall' && (
                <span className="ml-1 text-xs text-slate-500">(paid)</span>
              )}
              {source.use === 'adapt' && (
                <span className="ml-1 text-xs text-slate-500">(adapted, {source.license})</span>
              )}
            </li>
          );
        })}
      </ul>
    </SectionFrame>
  );
}
