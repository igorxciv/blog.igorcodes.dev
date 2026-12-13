# Visual explanations in articles

Plan a visual for every new post and substantial revision. A technical article
should usually have at least one visual explanation. For a short observation
or an argument that reads better as prose, give the reason for skipping it in
the writing handoff. Keep that note out of the article. A decorative image
doesn't count.

## Before drafting

1. Which idea is hardest to hold in your head?
2. What relationship would be easier to see?
3. What could the reader change, and what would they learn from the result?
4. Would depth convey something useful, such as which layer is active?
5. What should the reader be able to predict or explain afterward?

Pick the simplest form that answers those questions. Check the
[component catalog](../.claude/skills/write-post/components.md) first.

| Reader's task | Start with |
| --- | --- |
| Compare outcomes, follow a sequence or trace dependencies | A static Compare, Steps or Hub diagram |
| Inspect a state change or move through time | A 2D control with a text readout |
| See a boundary, layer or relationship in space | A labeled 3D view with a stable viewpoint |
| Try a prediction and see its consequences | A small simulation with a reset control |

Put the figure beside the example. Let readers make their prediction before
showing the result, including in the preview. Aim for one substantial
interaction per article. A second needs its own learning goal.

In “Four spaces”, the reader first guesses which line prints. The diagram
then numbers the operations on two tracks. The active operation lifts and
the dashed nursery boundary shows where the wait happens. Moving the print
outside changes the order. This trace covers the two snippets in the post.
It makes no claim about the ordering of multiple child tasks.

## Authoring

Use a registered scene key, a sentence-case title and a short Markdown
caption. Write the result in the caption or surrounding prose. Feed readers
get the title and children. The Markdown mirror retains the MDX source.
Neither surface can rely on the player.

```mdx
<Visualization scene="async-execution" title="The two print orders">

Inside the block, `main` prints `done` before it waits. Outside, it has to wait for `job` to print `working` first.

</Visualization>
```

## Adding a scene

- Put reusable components in `components/mdx/visualizations/`. Register a
  server-renderable preview in `visualization.tsx` and a matching explicit
  dynamic import in `scene-loader.tsx`. The player is a default export.
  Keep the preview independent of that import. Test the model in `lib/`
  against the examples in the post.
- Use the blog's type, surfaces, borders and single accent. Label the
  important steps and states in words. Keep the page still until the
  reader acts. Honor reduced motion and forced colors. Support keyboard
  and touch without trapping scroll or requiring a drag.
- Keep the preview under 50 KB and reserve the same space for the player.
  Load zero bytes of interactive scene code, models or graphics libraries
  before Explore. Scrolling past the figure must never start a download of
  those resources. Prefer HTML, SVG or CSS when they can express the idea.
- Render only on changes. Pause playback when the figure leaves the viewport
  or the tab is hidden. Release timers, observers and any graphics resources
  on close or unmount. Keep a useful preview and caption on failure.

## Before publishing

1. Run `pnpm posts:lint`, `pnpm posts:validate`, `pnpm check` and
   `pnpm build`. Serve the build with `pnpm start`. Confirm the generated
   article contains the latest caption.
2. On a cold load, compare network requests before scrolling, at the preview
   and after Explore. Record the preview size and the deferred asset sizes.
   Check another article that has no scene. Verify that the following
   paragraph stays put through loading and activation.
3. Check phone and desktop widths, both themes, keyboard focus, reduced
   motion and forced colors. Try every branch, change an input mid-run,
   pause, scroll away, step, replay and reset. Compare with the prose.
4. Block the scene request, then test separately with JavaScript disabled.
   Read the article in each case. Check the title and takeaway in
   `/rss.xml`, `/feed.json` and `/api/md/<slug>`.
