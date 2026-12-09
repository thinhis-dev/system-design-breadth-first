---
phase: 2
title: "Content model and authoring guide"
status: completed
priority: P1
effort: "6h"
dependencies: [1]
---

# Phase 2: Content model and authoring guide

## Goal

Every topic has one fixed file shape, a script rejects bad content, and a guide tells the writer how to write each layer.

## Content layout

```text
content/
  stages.yaml                 # stage id, order, title, the symptom that opens the stage
  sources.yaml                # source registry, cited by id
  topics/
    s04-load-balancing/
      load-balancer/
        en.mdx                # all layers, English
        quiz.en.yaml          # diagnostic and check questions
        vi.mdx                # added in phase 12
        quiz.vi.yaml          # added in phase 12
  case-studies/
    url-shortener/
      en.mdx
      quiz.en.yaml
```

## Topic frontmatter (zod schema)

```yaml
id: load-balancer             # unique, kebab-case, equals the folder name
title: Load balancer
stage: s04-load-balancing
order: 1                      # order inside the stage
tier: core                    # core | advanced
summary: Spreads requests over many servers and skips the unhealthy ones.
prerequisites: [horizontal-scaling, stateless-services]
related: [reverse-proxy, api-gateway, consistent-hashing]   # "you should also know"
keywords: [health check, round robin, least connections, sticky session, L4, L7]
sources: [primer, nginx-lb-docs, aws-elb-docs]               # ids from sources.yaml, two or more
lab: s4-two-apps-with-nginx   # optional, a slot for the lab ladder
```

## Layers inside the MDX body

The body uses fixed section components. Each section has a `level` prop. The path filter (phase 3) shows a section only when its level is in the chosen path.

| Component | Purpose | Levels used |
|---|---|---|
| `<Problem>` | What breaks without it. Starts from a symptom. | breadth |
| `<Solution>` | What it does and why it exists | breadth (short), detail (full) |
| `<Keywords>` | Terms with a one-line definition | breadth (3 to 5), detail (all) |
| `<Cost>` | Latency, money, new failure points | detail |
| `<TradeOffs>` | When not to use it, failure modes | detail |
| `<GoDeeper>` | Advanced sub-topics. Titles at breadth, short answers at detail, full answers at deep. | breadth, detail, deep |
| `<Diagram>` | A Mermaid diagram | any |
| `<Demo name="...">` | An interactive demo from phase 5 | any |
| `<References>` | Renders the `sources` list from `sources.yaml` | detail |

A section can repeat with different levels, for example `<Solution level="breadth">` and then `<Solution level="detail">`.

## Quiz file (zod schema)

```yaml
- id: lb-d1
  kind: diagnostic            # diagnostic | check
  type: mcq                   # mcq | scenario
  level: breadth              # breadth | detail | deep
  section: solution           # the section to reread when the answer is wrong
  prompt: ...
  scenario: ...               # only for type scenario: a short system description
  options:
    - text: ...
      correct: true
      why: ...                # every option explains itself
```

Minimum per topic at breadth: two diagnostic questions and two check questions. Diagnostic questions and check questions are different questions.

## Sources registry

```yaml
- id: primer
  title: The System Design Primer
  url: https://github.com/donnemartin/system-design-primer
  license: CC-BY-4.0
  use: adapt                  # adapt (with attribution) | cite (link only, own words)
  access: free                # free | paywall
```

A topic needs at least one `free` source. Copyrighted books and paid courses get `use: cite`. The writer never copies text or diagrams from a `cite` source.

## Files to Create / Modify

- Create: `/home/bim-dev/learning/system-design/content/stages.yaml`, `content/sources.yaml`
- Create: `/home/bim-dev/learning/system-design/src/content/schema.ts` (zod schemas for frontmatter, quiz, sources, stages)
- Create: `/home/bim-dev/learning/system-design/src/content/load-content.ts` (`import.meta.glob` loader, eager for metadata, lazy for MDX bodies)
- Create: `/home/bim-dev/learning/system-design/scripts/check-content.ts`
- Create: `/home/bim-dev/learning/system-design/scripts/new-topic.ts` (copies the template into a new folder)
- Create: `/home/bim-dev/learning/system-design/content/_template/en.mdx`, `content/_template/quiz.en.yaml`
- Create: `/home/bim-dev/learning/system-design/docs/content-guide.md`
- Modify: `/home/bim-dev/learning/system-design/package.json` (`check:content`, `new-topic` scripts)

## Tasks & Steps

1. Write `stages.yaml` from the stage list in the topic inventory. Each stage has a symptom sentence, for example "One server is too slow and has no backup".
2. Write `sources.yaml` with every source from the inventory. Set `license` and `use` for each one.
3. Write the zod schemas and the loader. The loader reads frontmatter at build time, so the map page does not load MDX bodies.
4. Write `check-content.ts`. It fails when:
   - frontmatter or quiz data does not match the schema
   - an id in `prerequisites`, `related`, or `sources` is unknown
   - the folder name differs from `id`
   - a topic has fewer than the minimum quiz questions at breadth
   - a quiz `section` names a section that the MDX body does not have
   - a `vi` file exists but its quiz ids differ from the `en` file
   - the prerequisite graph has a cycle
   - a topic has no source with `access: free`
5. Write the template files and `new-topic.ts`.
6. Write `docs/content-guide.md` with these rules:
   - Start every topic from a symptom. Do not start from a definition.
   - Write each layer for its reader: breadth for "what and why", detail for "how and what it costs", deep for "edge cases and alternatives".
   - Use plain English and short sentences. Define each term at first use.
   - Read at least two sources, close them, then write from your notes. Never paste source text.
   - Quiz rules: one clear right answer, plausible wrong answers that match real mistakes, a `why` on every option. A scenario question describes a system and asks what breaks first.
   - A review checklist: facts match two sources, no copied text, quiz answers are correct, prerequisites and related links make sense.

## Verification

- `npm run check:content` passes on the template topic and fails on a broken copy (unknown source id, missing quiz).
- Unit tests for the schemas and the cycle check run with `npm run test`.
