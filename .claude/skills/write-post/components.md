# Post components

Every MDX component a post can use, with syntax and budgets. Components live in
`components/mdx/` and are registered in `mdx-components.tsx`.

## Rules for every component

- Content goes in **children**, as Markdown inside the tag. The RSS and JSON
  feeds unwrap tags and keep only children, plus a `title` prop, which they
  print as a bold line. Any other prop is invisible in feeds.
- Leave a blank line after every opening tag and before every closing tag, or
  the Markdown inside is not parsed.
- Props are straight double-quoted strings. Boolean props are bare (`muted`).
  No `{...}` expressions.
- In prose, write "less than" or "under" instead of a raw `<`.

## Optional reading aids

There are no minimums. Use plain prose where it reads better. Avoid repeating
the same point in a summary, a highlight and a closing box.

| Component | Budget |
|---|---|
| `KeyPoints` | once at most, when readers need a summary to navigate a long post |
| `PullQuote` | at most two |
| `<mark>` | at most six, never two in one paragraph |
| Diagrams (`Compare`, `Steps`, `Hub`) | only where they clarify a relationship |
| `Checklist` or `Takeaway` | choose one if it gives the reader something useful to take away |

### KeyPoints

Summarize the claims a reader may need to look up. `title` defaults to "The short
version".

```mdx
<KeyPoints>

- Finishing a task and learning from it are different outcomes.
- ...

</KeyPoints>
```

### PullQuote

A sentence set large that fills in as it scrolls into view. Keep it in the
flow of the argument and remove any duplicate from the surrounding text.

```mdx
<PullQuote>

AI can help you produce an answer without helping you build the mental model behind it.

</PullQuote>
```

### Highlighted sentence

Wrap a key sentence inside a normal paragraph in `<mark>`. A marker stroke draws
under it as it enters the screen.

```mdx
Most of it is fine. <mark>The damage happens when you skip the hypothesis.</mark> Here is why.
```

### Takeaway

A short boxed conclusion, one paragraph. `title` defaults to "Takeaway".

```mdx
<Takeaway>

Give away the typing. Keep the guessing and the debugging until you can do them without help.

</Takeaway>
```

### Checklist

An actionable list drawn with check marks.

```mdx
<Checklist title="Before you send the proposal">

- Explain the problem in one sentence.
- ...

</Checklist>
```

### Brief

Labelled fields: each list item opens with a bold label ending in a period. Use
for structured examples such as Problem, Impact and Proposal.

```mdx
<Brief title="Decision-ready version">

- **Problem.** Payment provider logic is spread across billing, onboarding and plans.
- **Impact.** The last two plan changes took about three extra weeks.
- **Proposal.** Spend one sprint isolating the provider behind one interface.

</Brief>
```

### Callout

Context, caveats and source framing. `type` is `note`, `warning` or `success`.

```mdx
<Callout title="Context" type="note">

This post builds on [Anthropic's research on AI and coding skills](https://...).

</Callout>
```

## Diagrams

Plan a visual for each article using the
[visualization guide](../../../docs/visualization-guide.md). Prefer a static
diagram when the reader only needs to see a relationship.

### Visualization

Use one substantial interaction by default. The registered `async-execution`
scene traces the two Trio examples in “Four spaces”. The static diagram
shows both outcomes. Explore loads the controls. Keep the takeaway in
Markdown children for readers who skip the interaction.

```mdx
<Visualization scene="async-execution" title="The two print orders">

Inside the block, `main` prints `done` before it waits. Outside, it has to wait for `job` to print `working` first.

</Visualization>
```

The `billing-lookup` scene in “Which feature pays for the refactor?” follows
a price ID through separate or shared lookups. Readers can remove the ID and
compare tests that start with an enterprise plan or a provider event.

### Static diagrams

Diagrams replace ASCII art; the linter rejects ```` ```figure ```` fences in
new posts.

### Compare

Two paths side by side. Each column holds an ordered list drawn as a timeline;
the **last item is drawn as the outcome**. Mark the weaker or "before" column
`muted`; its outcome is struck through.

```mdx
<Compare title="Two ways through the same task">

<CompareColumn title="Doing it yourself">

1. A problem you can't solve yet
2. Make a guess
3. Your mental model updates

</CompareColumn>

<CompareColumn title="Asking AI first" muted>

1. A problem you can't solve yet
2. Paste the answer
3. Mental model unchanged

</CompareColumn>

</Compare>
```

### Steps

One numbered sequence drawn as a timeline. Add `muted` for a weaker path.

```mdx
<Steps title="A decision-ready technical debt proposal">

1. Problem. Name the technical issue in one sentence.
2. Impact. Connect it to users, delivery or team health.
3. Proposal. Ask for a specific investment with a way to check it.

</Steps>
```

### Hub

One cause in the middle with its effects branching off. The first paragraph is
the centre; the list holds three to six branch labels of two to four words.
On a phone the branches stack on one spine.

```mdx
<Hub title="Technical debt as a risk map">

Payment provider code spread across billing, onboarding and plans

- Delivery risk
- Team knowledge
- Release confidence
- Roadmap predictability

</Hub>
```

### VisualGrid and VisualCard

Comparison cards in a grid of two or three columns. `tone` is `default`,
`accent` for the good option or `warning` for the bad one; it colours the
card's top edge and eyebrow. Keep eyebrows in sentence case and bodies to one
or two sentences.

```mdx
<VisualGrid columns="2">
  <VisualCard eyebrow="Too much" title="The architecture review" tone="warning">
    One sentence on why this framing loses the room.
  </VisualCard>
  <VisualCard eyebrow="Better" title="The planning version" tone="accent">
    One sentence on why this one works.
  </VisualCard>
</VisualGrid>
```

### TableBlock

A real nested `<table>`; raw Markdown tables do not render. Syntax is in
`content/posts/AGENTS.md`. Keep cells short; tables scroll sideways on phones.
Skip the `footer` prop unless it adds information the table lacks.

## Fenced blocks

- ```` ```text ```` renders as a prompt card. Add a label in the fence meta:
  ```` ```text label="Prompt" ````.
- A ```` ```text ```` fence whose body contains `->` renders as a row of chips
  joined by arrows: `run code -> see error -> ask AI -> paste fix`.
- Real code fences (```` ```ts ````, ```` ```bash ````) are syntax-highlighted.
