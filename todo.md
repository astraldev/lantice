# To do

## Next

- [ ] Custom practice: pick a language, direction, level and number of sentences, on the usual typing
      screen. The sentences come from the stories we have. Agree on the design first.
- [ ] Sentence of the day on the home page, for people who have finished the story there. Everyone else
      still gets the story.

## Bugs

- [ ] Reloading right after typing a word can lose that word. Reloading right after a reset can stop
      the reset.
- [ ] German closing quotes move to the start of the next sentence when a long line is split, in 15
      sentences such as sentence 3 of `de-book-0164`. `OPENING_PUNCT` in `sentence-splitter.ts` counts
      `“` as an opening mark. Fix it there, then build the stories again.
- [ ] Cloudflare's "Workers Builds: lantice" check fails on pull requests. Find out why.

## Stories

Translate found books only, line by line. The `story-corpus` skill says how. English books picked for
B2, by number in asp-source: 0299, 0092, 0254, 0289, 0170, 0195, 0168.

- [ ] Arabic B2: 5 of 10 stories
- [ ] German B2: 9 of 10
- [ ] Spanish B2: 9 of 10
- [ ] French B2: 9 of 10
- [ ] Japanese B2: 7 of 10
- [ ] Russian B2: 3 of 10
- [ ] Write alternative answers for the stories translated here. Arabic, German, Japanese and Norwegian
      accept nothing extra yet. French, Spanish and Russian have a few synonyms.

## Other

- [ ] Write a code-writing guide for scripts.
