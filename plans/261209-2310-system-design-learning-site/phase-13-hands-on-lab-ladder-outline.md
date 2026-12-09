---
phase: 13
title: "Hands-on lab ladder outline"
status: pending
priority: P3
effort: "3h"
dependencies: [9]
---

# Phase 13: Hands-on lab ladder outline

## Goal

A written outline of the lab ladder that follows the topic stages. No lab code. A later plan builds the labs from this outline.

## Ladder draft

Each step follows the same loop: see the problem in a measurement, add one component, measure again.

| Step | Setup | Problem to see | Topics | Measure |
|---|---|---|---|---|
| 1 | One app container | Latency rises with load. | latency, throughput | k6 requests per second and p95 latency |
| 2 | App and Postgres in separate containers | A slow query blocks requests. | SQL, indexes | query time before and after an index |
| 3 | Two app containers and Postgres | Clients know only one address. Sessions get lost. | horizontal scaling, stateless services | which instance served each request |
| 4 | Add nginx as a load balancer | One app container stops. | load balancer, health check | error rate during the stop |
| 5 | Add Redis as a cache | The database is the bottleneck for reads. | cache, cache-aside | p95 latency and database queries per second |
| 6 | Add a Postgres read replica | Reads still overload the leader. | replication, read-your-writes | replica lag and stale reads |
| 7 | Add a queue and a worker | A slow job blocks the request. | message queue, async workers | request latency and queue depth |
| 8 | Later: networking, sharding, failure tests | To be decided in the lab plan | partitioning, CAP | To be decided |

Start with Docker Compose on one machine. It is free, it resets in seconds, and every intern can run it. Cloud VMs come later, for networking topics and real failures.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/docs/lab-ladder.md`
- Modify: `/home/bim-dev/learning/system-design/content/topics/*/*/en.mdx` (fill the `lab` frontmatter field for the topics in the table)

## Tasks & Steps

1. Write `docs/lab-ladder.md` from the table. For each step, add the goal, the starting state, the change, what to measure, and the question the learner answers.
2. Set the `lab` field on each linked topic. The topic page shows "Lab coming soon" for these topics.

## Verification

- Every topic named in the table has a `lab` field, and `npm run check:content` passes.
