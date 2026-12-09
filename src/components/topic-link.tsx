import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { caseById, topicById } from '../content/load-content.ts';

/** `<TopicLink id="dns" />` links to a topic (or case study) by id, with its title as the text. */
export function TopicLink({ id, children }: { id: string; children?: ReactNode }) {
  const topic = topicById.get(id);
  const kase = caseById.get(id);
  if (!topic && !kase) return <span className="text-rose-700">{children ?? id}</span>;
  return (
    <Link to={topic ? `/topic/${id}` : `/case/${id}`} className="link">
      {children ?? topic?.title ?? kase?.title}
    </Link>
  );
}
