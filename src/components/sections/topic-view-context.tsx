import { createContext, useContext } from 'react';
import type { Level } from '../../content/schema.ts';

export type TopicView = {
  /** Layers that the current path shows for this page. */
  layers: Level[];
  /** Section ids to highlight after a wrong diagnostic answer. */
  highlight: ReadonlySet<string>;
  /** Source ids from the frontmatter, for <References>. */
  sourceIds: string[];
  /** When set, only these sections show (a collapsed page after a perfect diagnostic). */
  only: ReadonlySet<string> | null;
};

export const TopicViewContext = createContext<TopicView>({
  layers: ['breadth'],
  highlight: new Set(),
  sourceIds: [],
  only: null,
});

/** Whether a section, diagram or demo at this level shows in the current view. */
export function isShown(view: TopicView, level: Level, sectionId: string | null): boolean {
  if (!view.layers.includes(level)) return false;
  return view.only === null || (sectionId !== null && view.only.has(sectionId));
}

export const useTopicView = () => useContext(TopicViewContext);
