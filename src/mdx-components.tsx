import type { MDXComponents } from 'mdx/types';
import { Diagram } from './components/diagram.tsx';
import {
  AtTenX,
  BuildingBlocks,
  Estimation,
  HardPart,
  HighLevelDesign,
  Requirements,
} from './components/sections/case-sections.tsx';
import { GoDeeper } from './components/sections/go-deeper.tsx';
import { References } from './components/sections/references.tsx';
import {
  Cost,
  Keywords,
  Problem,
  Solution,
  TradeOffs,
} from './components/sections/topic-sections.tsx';
import { TopicLink } from './components/topic-link.tsx';
import { Demo } from './demos/demo-registry.tsx';

/** The components that MDX content can use by name. */
export const mdxComponents: MDXComponents = {
  Problem,
  Solution,
  Keywords,
  Cost,
  TradeOffs,
  GoDeeper,
  References,
  Diagram,
  Demo,
  TopicLink,
  Requirements,
  Estimation,
  HighLevelDesign,
  BuildingBlocks,
  HardPart,
  AtTenX,
};
