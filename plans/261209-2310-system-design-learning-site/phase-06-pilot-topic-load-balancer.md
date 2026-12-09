---
phase: 6
title: "Pilot topic: load balancer at all depths"
status: completed
priority: P1
effort: "5h"
dependencies: [4, 5]
---

# Phase 6: Pilot topic: load balancer at all depths

## Goal

One topic is complete at all three depths. It proves that the template, the path filter, the quiz, and the demos work together before the bulk writing starts.

## Content outline

- Problem (breadth): one app server is full and has no backup. Two servers exist now, but clients know only one address.
- Solution (breadth): one entry point that spreads requests and skips unhealthy servers.
- Solution (detail): health checks, algorithms (round robin, weighted, least connections, IP hash), session handling (sticky sessions compared with stateless servers and a shared session store).
- Keywords: health check, round robin, least connections, sticky session, L4, L7, failover, horizontal scaling.
- Cost (detail): one more network hop, the load balancer itself becomes a single point of failure, cost of a managed load balancer.
- Trade-offs (detail): L4 compared with L7, hardware compared with software and managed, when DNS load balancing is enough.
- Go deeper (titles at breadth, short at detail, full at deep):
  - load balancing algorithms and when each one fails
  - layer 4 compared with layer 7
  - high availability for the load balancer (active-passive, floating IP, anycast)
  - load balancer compared with reverse proxy and API gateway
  - global load balancing (GeoDNS, anycast)
  - connection draining and slow start
- Demo: `load-balancer`.
- Diagram: clients, the load balancer, three app servers, one database.
- Quiz: three diagnostic and four check questions at breadth, two at detail, two at deep. At least two are "what breaks?" scenarios.
- Sources (at least three): the primer, nginx documentation on HTTP load balancing, AWS Elastic Load Balancing documentation, and one engineering blog post (for example the Cloudflare or GitHub post on their load balancer).

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/content/topics/s04-load-balancing/load-balancer/en.mdx`
- Create: `/home/bim-dev/learning/system-design/content/topics/s04-load-balancing/load-balancer/quiz.en.yaml`
- Modify: `/home/bim-dev/learning/system-design/content/sources.yaml` (add missing sources)
- Modify: `/home/bim-dev/learning/system-design/docs/content-guide.md` (add lessons from the pilot)

## Tasks & Steps

1. Read the sources. Write notes in your own words. Then write the topic from the notes.
2. Write the quiz with the rules from the content guide.
3. Read the page on all three paths and on a phone-sized screen.
4. Run the review checklist from the content guide.
5. Update the content guide and the template with anything the pilot taught. Examples: a section that was too long, or a quiz rule that did not work.

## Verification

- `npm run check:content` passes.
- On the breadth path the page reads in about five minutes. On the full-detail path, about 20 minutes.
- The Playwright learning flow test from phase 4 runs on this topic and passes.
