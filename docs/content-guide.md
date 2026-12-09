# Content guide

How to write a topic or case study for this site. Read it before the first topic, and keep it open during review. The pilot topic `content/topics/s04-load-balancing/load-balancer/` follows every rule here and is the reference example.

## Who reads it

The main reader is a mentor revising system design: they know some of it, and want to find their gaps fast. Interns use the site as a reference. Write for a reader who is smart and busy.

## Files

```text
content/topics/<stage-folder>/<id>/en.mdx        all layers, English
content/topics/<stage-folder>/<id>/quiz.en.yaml  diagnostic and check questions
content/case-studies/<id>/en.mdx, quiz.en.yaml
content/sources.yaml                             every source, cited by id
content/stages.yaml                              stage order and opening symptom
```

Create a topic with `npm run new-topic <stage-folder> <id> "Title"`, then fill it in. The field rules (kebab-case ids, folder name equals `id`, two or more sources) are checked by `npm run check:content`. The schemas are in `src/content/schema.ts`.

## Layers

Every section has a `level`: `breadth`, `detail`, or `deep`. The reader's path decides which levels show (rules in `src/learning/path.ts`).

| Layer | Answers | Sections |
|---|---|---|
| breadth | What is it, and why does it exist? | `<Problem>`, `<Solution>` (short), `<Keywords>` (3 to 5 terms), `<GoDeeper items={[...]}>` (titles only), one `<Diagram>` when a picture helps |
| detail | How does it work, and what does it cost? | `<Solution level="detail">`, `<Cost>`, `<TradeOffs>`, `<GoDeeper level="detail" title="...">` (two to four sentences each), `<References>` |
| deep | Edge cases, alternatives, numbers | `<GoDeeper level="deep" title="...">` (the full answer) |

Size targets: the breadth layer reads in about five minutes; all layers together in about 20.

- `<Problem>`: three to six sentences. Start from a symptom the reader can picture ("the one app server is at 100% CPU"), never from a definition.
- `<Solution level="breadth">`: one short paragraph: what it does and why that fixes the symptom.
- `<Keywords>`: a list, each term in bold with a one-line definition.
- `<GoDeeper>`: the breadth block lists every sub-topic title. Each title then gets one `detail` block and one `deep` block with **the same title text**.
- `<Diagram>`: Mermaid source inside a template literal: ``<Diagram caption="...">{`flowchart LR ...`}</Diagram>``.
- `<Demo name="...">`: one of the five demos in `src/demos/demo-names.ts`.
- `<TopicLink id="dns" />`: link to another topic by id.

## Writing rules

- Use plain English and short sentences. Define each term at first use.
- Write each layer for its reader: breadth for "what and why", detail for "how and what it costs", deep for "edge cases and alternatives".
- Read at least two sources, close them, then write from your own notes. Never paste source text, and never copy a diagram.
- Prefer free sources. A paywalled source is allowed only next to a free one, and every topic needs at least one `access: free` source.
- Sources with `use: cite` (books, paid courses, most blogs) are linked only. Sources with `use: adapt` (the System Design Primer, CC BY 4.0) may be adapted, with the attribution the References section prints.
- New sources go into `content/sources.yaml`. During parallel writing, only the controller session edits that file: writers send new entries to the controller.

### MDX traps (learned in the pilot)

- `{` and `}` start a JavaScript expression in MDX, and `<` starts a tag. In prose, put them in inline code (`` `GET /health` ``) or write them out in words.
- Diagram source goes in a template literal, so a backtick inside it breaks the page.
- Keep JSX props on one line or use valid JSX; MDX errors stop the build, so run `npm run build` (or `npm run dev`) after a big edit.

## Quiz rules

Each question has an `id` (unique across the whole site; prefix it with a short topic code, for example `lb-d1`), a `kind`, a `type`, a `level`, and a `section` to reread when the answer is wrong.

- Minimum per topic at breadth: two `diagnostic` and two `check` questions. They are different questions: diagnostic asks before reading, check after.
- One clear right answer. Wrong answers are plausible and match real mistakes ("add a cache" when the real problem is write load).
- Every option has a `why`, the right one included.
- Option texts are unique within a question. Tests and readers tell options apart by their text.
- A `scenario` question describes a small system in two or three sentences and asks what breaks first. Write at least one scenario question per stage.
- `section` must name a section that the body has, at a level the question's reader can see.
- Case studies: at least two "what breaks?" scenario questions.

## Frontmatter links

- `prerequisites`: what the reader should know first. They never block the page. An advanced prerequisite shows as "recommended".
- `related`: the "you should also know" list. Take it from the inventory's prerequisites and go-deeper titles, and add later topics that answer the same symptom.
- Links to topics that are not written yet fail the strict check. During the content waves, run `npm run check:content -- --allow-pending` to see them as warnings.

## Review checklist

Run it for every topic before you call it done.

- [ ] Every fact matches at least two independent sources (the primer alone is not enough).
- [ ] No copied text or diagrams; every sentence is written from notes.
- [ ] The problem starts from a symptom, and the breadth layer reads in about five minutes.
- [ ] Each quiz question has exactly one right answer, and every `why` is correct.
- [ ] Prerequisites and related links make sense for a reader at this stage.
- [ ] `npm run check:content` passes (with `--allow-pending` during the waves).
- [ ] The page renders on all three paths and on a phone-sized screen.
