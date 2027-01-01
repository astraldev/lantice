# Lantice

Practice a language by translating short stories, one word at a time.
Try it at [lantice.ekureedem.workers.dev](https://lantice.ekureedem.workers.dev).

## About

The story shows "The cat is sleeping", and you type "Le chat dort". When you are stuck, you can
reveal a letter or skip the word.

There are stories in French, Spanish, German, Japanese, Norwegian, Arabic and Russian, from first
words to upper intermediate. You do not need an account, because your progress stays in your
browser. The stories also work without a connection.

## Credits

| Used for       | Source                            | License                   |
| -------------- | --------------------------------- | ------------------------- |
| Stories        | [MeloLingua][melolingua]          | CC BY-NC 4.0              |
| Stories        | [Global Storybooks][storybooks]   | CC BY 4.0 or CC BY-NC 4.0 |
| Poems          | [PoetryDB][poetrydb]              | CC BY 4.0                 |
| Word meanings  | [Wiktionary][wiktionary]          | CC BY-SA 4.0              |
| Word lookups   | [Free Dictionary API][dictionary] | CC BY-SA 4.0              |
| Word links     | [word-graph][word-graph]          | [Several][word-licenses]  |
| Illustrations  | [Open Doodles][doodles]           | CC0 1.0                   |
| Sound          | [Correct Bell][sound] by Fupicat  | CC0 1.0                   |
| Icons and logo | [Lucide][lucide]                  | ISC                       |
| Font           | [Geom][geom]                      | SIL OFL 1.1               |

AI models translated the poems and some of the Global Storybooks for Lantice. The CC BY-NC stories
do not allow commercial use.

## Contributing

Open an issue before you start on a feature or a redesign. You can send a fix as a pull request
right away.

Read [AGENTS.md](AGENTS.md) first, because it lists the project rules that you cannot see from the
code. Commit messages follow [Conventional Commits][commits], and Git refuses any other message.

Report a mistake in a story to the project it came from, since the files in `public/corpus` are
copied from there.

## Development

You need Node 26 and pnpm. This starts the app at `http://localhost:3000`:

```bash
pnpm install
pnpm dev
```

Run these before you open a pull request:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:behavior
```

## License

The code is under the [Apache License 2.0](LICENSE). It does not cover the Lantice name, logo or
visual design, so give anything you publish from this code its own.

[commits]: https://www.conventionalcommits.org
[dictionary]: https://freedictionaryapi.com
[sound]: https://freesound.org/people/Fupicat/sounds/538147/
[word-graph]: https://github.com/astraldev/word-graph
[word-licenses]: https://github.com/astraldev/word-graph/blob/main/data/LICENSE.md
[doodles]: https://www.opendoodles.com
[geom]: https://fonts.google.com/specimen/Geom
[lucide]: https://github.com/lucide-icons/lucide
[melolingua]: https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories
[poetrydb]: https://poetrydb.org
[storybooks]: https://github.com/global-asp/global-asp
[wiktionary]: https://en.wiktionary.org
