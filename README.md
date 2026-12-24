# Lantice

Practice a language by translating short stories, one word at a time.

## About

The story shows "The cat is sleeping", and you type "Le chat dort". Each word has to be right
before the next one starts. When you are stuck, you can reveal a letter or skip the word.

You can practice:

- French
- Spanish
- German
- Japanese
- Norwegian
- Arabic

Every language has stories in five levels, from A0 for first words to B2 for upper intermediate.
You can also turn a story around, so that it shows the other language and you type English.

You do not need an account. Your progress stays in your browser. If you use two devices, you can
connect them, and they copy your progress directly to each other.

## Credits

| Used for       | Source                            | License                   |
| -------------- | --------------------------------- | ------------------------- |
| Stories        | [MeloLingua][melolingua]          | CC BY-NC 4.0              |
| Stories        | [Global Storybooks][storybooks]   | CC BY 4.0 or CC BY-NC 4.0 |
| Word meanings  | [Wiktionary][wiktionary]          | CC BY-SA 4.0              |
| Word lookups   | [Free Dictionary API][dictionary] | CC BY-SA 4.0              |
| Illustrations  | [Open Doodles][doodles]           | CC0 1.0                   |
| Icons and logo | [Lucide][lucide]                  | ISC                       |
| Font           | [Geom][geom]                      | SIL OFL 1.1               |

The CC BY-NC stories do not allow commercial use, so you cannot sell them or charge for access to
them.

Made by [@astraldev](https://github.com/astraldev).

## License

The code is under the [Apache License 2.0](LICENSE), so you can read it, change it and use it in a
project of your own.

The license does not cover the Lantice name, its logo or its visual design, which includes the
layout, the colors and the way the illustrations are drawn here. If you publish something made from
this code, give it its own name, logo and design.

The work listed under [Credits](#credits) keeps its own licenses.

## Contributing

Open an issue before you start on a feature or a redesign, so the idea is agreed on before you
write the code. You can send a fix as a pull request without an issue.

Read [AGENTS.md](AGENTS.md) before you change the code. It lists the project rules that you cannot
see from the code itself.

Before you open a pull request:

1. Add or update a test for what you changed.
2. Run [the checks](#run-the-checks). GitHub runs the same ones on your pull request.
3. Write commit messages as [Conventional Commits][commits], such as
   `fix(sync): reconnect after a lost connection`. Git refuses any other message.

Report a mistake in a story to the project it came from. The files in `public/corpus` are copied
from there by a script, which overwrites any edit you make to them.

## Development

### Start the app

Install Node 26 and pnpm. Then install the packages:

```bash
pnpm install
```

Start the app, and open `http://localhost:3000`:

```bash
pnpm dev
```

### Run the checks

| Command              | What it checks             |
| -------------------- | -------------------------- |
| `pnpm lint`          | Code rules and formatting  |
| `pnpm typecheck`     | Types                      |
| `pnpm test`          | Unit and integration tests |
| `pnpm test:behavior` | The running app, in Chrome |

`pnpm lint:fix` corrects the formatting, and the code rules that have an automatic fix.

### Measure a build

GitHub measures every pull request, and the check fails when a build misses one of these limits:

| Command                   | Limit                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm measure:cpu`        | 10 ms of CPU time for each request, as on Cloudflare's free plan, and 20 ms for the first one |
| `pnpm measure:lighthouse` | A Lighthouse score of at least 85 for each page, in every category                            |

To run them yourself, build the app first:

```bash
pnpm build
```

`pnpm measure:lighthouse` also needs the build running, so start it in another terminal:

```bash
pnpm preview
```

### Deploy

GitHub publishes every push to `main` that passes the checks. It publishes the same build that it
measured, so a build over the limit never goes live.

Add these to the repository on GitHub, under Settings → Secrets and variables → Actions:

| Name                    | Kind     | Value                                              |
| ----------------------- | -------- | -------------------------------------------------- |
| `SITE_URL`              | Variable | Address of the site, such as `https://example.com` |
| `CLOUDFLARE_API_TOKEN`  | Secret   | A token that can edit Workers                      |
| `CLOUDFLARE_ACCOUNT_ID` | Secret   | The account that runs the site                     |

Nothing is published while `SITE_URL` is empty.

### Update the stories

Download the stories again and replace everything in `public/corpus`:

```bash
node scripts/corpus.ts
```

[commits]: https://www.conventionalcommits.org
[dictionary]: https://freedictionaryapi.com
[doodles]: https://www.opendoodles.com
[geom]: https://fonts.google.com/specimen/Geom
[lucide]: https://github.com/lucide-icons/lucide
[melolingua]: https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories
[storybooks]: https://github.com/global-asp/global-asp
[wiktionary]: https://en.wiktionary.org
