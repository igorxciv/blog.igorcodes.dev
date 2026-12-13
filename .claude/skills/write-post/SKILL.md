---
name: write-post
description: Write, rewrite or edit a blog post in content/posts. Use when drafting a new post from notes or an idea, restructuring an existing post for readability, removing AI slop from post prose, or adding visuals, diagrams and reading aids to a post.
---

# Write a post

A post on this blog is an `.mdx` file under `content/posts/YYYY/MM/DD/<slug>.mdx`,
rendered at runtime with the components in `mdx-components.tsx`. The work is
done when the post states one clear argument in plain, human prose, reads
easily on a phone, and passes every check in step 6.

Read these references before drafting:

- [`docs/writing-style.md`](../../../docs/writing-style.md): voice, sentence
  rules, rhythm and the shape of a post. It is the authority on prose.
- [`components.md`](components.md): every MDX reading aid and diagram, with
  syntax and per-post budgets.
- [`docs/visualization-guide.md`](../../../docs/visualization-guide.md) covers
  visual planning, scene design and verification.
- [`content/posts/AGENTS.md`](../../../content/posts/AGENTS.md): frontmatter,
  sourcing, tables and images.

## Steps

1. **Find the argument.** Identify the author's judgment and the detail that
   makes it worth discussing. For a rewrite, note what the old post argues,
   which lines sound like the author and where it repeats itself. Pick the
   example that best tests the argument. Outline only if useful.

   **Plan the visual.** For every new post and substantial revision, answer
   the five questions in the visualization guide. Choose the simplest way
   to show the hardest relationship. Include a visual in technical articles
   by default. Give the reason for an exception in the handoff.

2. **Gather the facts.** List every figure, quote and source the post will use.
   Open each source and confirm the exact number and wording; drop what you
   cannot confirm. For a rewrite, check the facts already in the post too.
   Done when every factual claim has a verified source or is framed as an
   illustrative example.

3. **Create the file.** For a new post run `pnpm new:post "<title>"`, which
   writes the dated file and frontmatter. Set `topics`, `tags`, `description`
   and `published` per `content/posts/AGENTS.md`.

4. **Draft the prose.** Follow the example through the decision. Preserve
   the author's words where they work. Never turn an illustration into a
   personal memory. Read the title, description and opening together and
   cut repetition. Stop when the reader has the answer.

5. **Review the layout.** Place the visual beside the example, after any
   prediction. Keep the argument readable in text alone. Check interactive
   scenes against the visualization guide's publishing checklist.

6. **Check.** Run, from the repo root:

   ```bash
   pnpm posts:lint content/posts/YYYY/MM/DD/<slug>.mdx   # slop tells and budgets
   pnpm posts:validate                                   # frontmatter schema
   pnpm build                                            # compiles every MDX post
   ```

   Then do the self-audit at the end of `docs/writing-style.md`: read the post
   top to bottom, checking the author's claims and cutting repetition.
   Finally open the post with `pnpm dev` at
   `/blog/YYYY/MM/DD/<slug>` at desktop and phone widths and look at every
   component. Done when the linter reports 0 findings, validate and build
   pass, the self-audit turns up nothing new, and every component renders as
   intended at both widths.

7. **Report.** Give the file path, the word count and `readingTime`, the
   components used and where, and every fact added with its source. Explain
   what the visual teaches or why the post works better without one.
