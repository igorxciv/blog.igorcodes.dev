# Writing style reference

This is the prose guide for Igor's blog. The `write-post` skill and the
`blog-post-writer` agent both use it. Write in English, whatever language
the notes came in.

## Find the judgment worth sharing

Write for a colleague who knows the conventional advice and might reasonably
disagree with you. What would you do here? Which detail would change your mind?
Look for that detail in the notes before drafting an outline.

"Technical debt slows delivery" gives a reader very little to argue with.
"I'd let the engineer who knows billing best review the change and have
someone else implement it" invites a good objection. What if the release is
next week? Follow that objection as far as it changes the decision.

Keep the author's own phrasing where it carries the idea. "The sprint you ask
for comes out of someone else's plan" earns its place because it makes you
wonder whose plan. Follow it with the feature that slips.

## Voice and evidence

- Use "I" for a judgment the author makes or an experience they supplied.
  Keep "I'd try" distinct from "I tried". Never invent a memory, a team,
  dialogue from a meeting, a mistake or a result to sound personal.
- When a story depends on a missing fact, ask for that fact. An illustrative
  example is fine when the reasoning stands on its own. Make that clear
  before the first number or quote and keep the details consistent.
- Let a dry aside survive if it sounds like the author. Skip jokes added to
  make a paragraph feel human. Read the paragraph without the joke.
- Give a reader something to inspect. Show the line that changes the output,
  the proposed diff or the part of the estimate you doubt. Explain the
  mechanism before reaching for an analogy.
- Verify figures and quotes against the original source. Link it with a
  descriptive label beside the claim. Say what the researchers measured,
  where their evidence ends and what you make of it. Check the headline
  against those limits too.

## Shape of a post

The page prints the title and description above the body. Read all three
together. If the first paragraph says the same thing again, start further in.

Choose a form that suits the material. A debugging note might open with ten
lines of code and a prediction. A proposal can stand on its own for a few
paragraphs before you pick it apart. A short observation may need no headings
at all. There's no target length or section count.

Use headings when a reader might want to find their way back to a particular
part. CSS numbers them automatically. Keep lists for things a reader will
actually work through or compare.

Start with plain Markdown and [plan a visual explanation](visualization-guide.md).
Most technical posts should show the hardest relationship beside the example.
Leave room for the reader to guess before revealing the answer. Keep the
argument clear for someone reading in a feed.
An essay can end on the last decision, a result or a question left open.
Stop when another paragraph would repeat the point.

Omit `readingTime` unless there's a reason to override the site's estimate.
The site counts the rendered words at 225 words per minute.

## Sentences and rhythm

- Prefer ordinary words and specific verbs. "We tested every upgrade by
  hand" tells the reader more than "release confidence suffered".
- Vary sentence length. Keep related thoughts together. A short paragraph
  can stand alone. Several in a row start to sound like a speech.
- Cut sentences that announce the next sentence. Watch for "the real
  question", "the uncomfortable part" and "what this means in practice".
- Use the same name for the same thing. Avoid forced contrasts and lists
  padded to three items.
- Use sentence case, straight quotes and light emphasis. Prefer periods
  and commas. Work asides into the sentence or give them their own line.

## Self-audit

Read the rendered draft aloud. Where do you start skimming? Delete the second
explanation of an idea and see if anything went missing. Check the ending
against the opening. What can the reader now predict or decide that they
couldn't before?

Check every first-person claim against the notes or earlier post. Read the
strongest objection fairly. If a different engineer could sign the whole
draft without changing a word, go back to the choice the author made and
why. Don't compensate by adding slang.

Run `pnpm posts:lint` for house style. It checks filler terms, punctuation,
heading style, chains of short paragraphs and limits on emphasis. It can't
tell whether the argument is interesting or who wrote it.
