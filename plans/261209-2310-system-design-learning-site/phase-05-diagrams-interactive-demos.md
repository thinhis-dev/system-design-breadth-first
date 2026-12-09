---
phase: 5
title: "Diagrams and interactive demos"
status: completed
priority: P2
effort: "10h"
dependencies: [3]
---

# Phase 5: Diagrams and interactive demos

## Goal

Topics can show Mermaid diagrams, and five small demos make the key ideas visible.

## Mermaid

- A `<Diagram>` component takes the Mermaid text as children and renders it on the client.
- The component loads Mermaid with a dynamic `import()`, so pages without diagrams do not load it.
- It uses one site theme, and it shows the source text as a fallback when rendering fails.

## Demos (five at most)

Each demo is one React component with SVG and plain state. No chart or animation library. Each demo has a "what to notice" caption and works with the keyboard.

| Demo | Used in | What the reader does | What the reader sees |
|---|---|---|---|
| `load-balancer` | load-balancer | Sends requests. Picks round robin, least connections, or IP hash. Takes a server down. | Requests spread, a slow server collects queues under round robin, the health check removes a dead server. |
| `cache` | cache, cache strategies | Reads keys with a small LRU cache in front of a slow database. | Hits, misses, eviction, and the hit ratio. |
| `consistent-hashing` | consistent hashing, partitioning | Adds and removes nodes on a ring, with and without virtual nodes. | How many keys move, compared with `hash mod N`. |
| `replication-lag` | replication, read-your-writes | Writes to the leader and reads from a follower with a lag slider. | Stale reads, and how "read from leader after write" fixes them. |
| `queue-backpressure` | message queue, backpressure | Changes the producer rate and the consumer count. | Queue depth grows or drains, and a bounded queue rejects work. |

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/src/components/diagram.tsx`
- Create: `/home/bim-dev/learning/system-design/src/demos/demo-registry.ts` (name to lazy component)
- Create: `/home/bim-dev/learning/system-design/src/demos/load-balancer-demo.tsx`, `cache-demo.tsx`, `consistent-hashing-demo.tsx`, `replication-lag-demo.tsx`, `queue-backpressure-demo.tsx`
- Create: `/home/bim-dev/learning/system-design/src/demos/sim/` (pure simulation logic per demo)
- Modify: `/home/bim-dev/learning/system-design/src/mdx-components.tsx` (register `Diagram` and `Demo`)

## Tasks & Steps

1. Build `<Diagram>` with lazy Mermaid and a fallback.
2. For each demo, write the simulation as pure functions in `src/demos/sim/` first, with unit tests. Example: round robin over three servers gives the order 1, 2, 3, 1.
3. Build the demo views on top of the simulation code.
4. Register the demos. `check-content` fails when an MDX file names a demo that is not in the registry.

## Verification

- Unit tests for every simulation pass.
- Each demo renders on the pilot or template page without console errors.
- Pages without a diagram do not load the Mermaid chunk (look at the network tab in `npm run preview`).

## Risks

- Demos can grow without end. Each demo gets two hours at most. If a demo goes over, cut its controls, not the other demos.
