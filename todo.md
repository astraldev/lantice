# To do in person

## Open

- Bring B2 up to 10 stories in every language. Now: Arabic 5, German 9, Spanish 9, French 9,
  Japanese 7, Norwegian 10, Russian 3. Every other level has at least 10.
  - Translate found books only, line by line. The `story-corpus` skill says how.
  - English books picked for this, by number in asp-source: 0299, 0092, 0254, 0289, 0170, 0195, 0168.
- Write alternative answers for the stories translated here. They accept English contractions,
  both word orders after a quote, and a few French, Spanish and Russian synonyms. Arabic, German,
  Japanese and Norwegian accept nothing extra yet.
- Custom practice: pick a language, direction, level and number of sentences, on the usual typing
  screen. The sentences can come from the stories we already have. Agree on the design first.
- Write an optimal code-writing guide, especially for scripts.
- Decide whether a sentence of the day is still wanted, now that the home page tells a story.
- Find out why Cloudflare's "Workers Builds: lantice" check fails on pull requests.
- German closing quotes move to the start of the next sentence when a long line is split, in 15
  sentences such as sentence 3 of `de-book-0164`. `OPENING_PUNCT` in `sentence-splitter.ts` counts `“`
  as an opening mark. Fix it there, then build the stories again.
- Saving can miss the last word when the page is reloaded right after typing it. A reset can be
  stopped the same way.
