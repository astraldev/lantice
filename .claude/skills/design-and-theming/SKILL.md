---
name: design-and-theming
description: The visual rules of this app and where colors, spacing and motion come from. Use before building or restyling any page, component, dialog, control, illustration or animation, before changing colors, and when fixing layout, contrast or loading flashes.
---

# Design and theming

Flat and calm. One accent, soft fills, little text. General CSS and
accessibility rules are in [`code-writing/references/writer/styles.md`](../code-writing/references/writer/styles.md),
and motion rules in [`code-writing/references/writer/motion.md`](../code-writing/references/writer/motion.md).

## Color

- Every color is a role in `app/assets/css/theme.css`, used as `text-(--ink-secondary)`. Tailwind's
  own colors are switched off, so `bg-blue-500` does nothing.
- One accent at a time: red by default, or the blue or purple a person picks in Settings. `theme.css`
  sets `--accent-hue` for each `data-accent`, and the tint of the light grays that goes with it. Never
  write a red of your own, and check a new screen in all three. Green (`--correct`) means correct or
  finished. Yellow (`--skipped`) means a word that was skipped or needed help. No teal, orange or pink.
  The logo, the app icon and shared pictures stay red.
- Dark mode is neutral charcoal with a slight cool tint and off-white text. No brown or red
  tint on dark surfaces, and no pure white.
- No bright borders or rings. Separate with a soft fill or a tinted selection.

## Shape and layout

- Reuse the utilities in `app/assets/css/main.css`: `panel` (dialogs), `stage` (live demo),
  `tile` (pressable block), `divider` (short solid line above a section), `raised` (two-tone
  button), `field` (inputs and selects).
- Use the `ui/` components first.
- Corners: controls and fields are `rounded-2xl`, sheets and blocks 1.5rem through `panel`,
  `stage` and `tile`, and discs `rounded-full`.
- Sizes come from Tailwind's scale: `w-140`, not `w-[560px]`.
- Only things that float above the page have a shadow, such as `SiteUpdateToast`.
- One layout grid: `app/layouts/default.vue` sets the width and padding, and
  `SitePageHeader` places the title. Do not add page-level padding of your own.
- Nothing squeezed. A title gets its own line, with a back button above or below it. Space
  groups apart, and use a card grid instead of leaving a wide empty side.
- A setting is a `UiLabeledRow`: the label left and one control right, so controls line up. A description is one
  short line, and is left out when the label says enough.
- Settings has sections of two or three rows. A new setting goes in the section it belongs to.
- Headings are semibold, labels medium, everything else regular.

## Typing screen

- The tools are `sticky` at the bottom. On phones they sit in a `panel` bar. On desktop they have no
  background, with Skip word and Show letter on the left and the report button on the right.
- With little height, such as a phone with its keyboard open, everything fits the screen and the page
  never scrolls. The `compact` variant in `main.css` holds these rules.
- The demo on the home page has no empty rows. Its words take one line on desktop. On phones the tiles are
  always the small ones of an open keyboard, and a second line opens only for a phrase that needs it, with
  an animated height. Words that still do not fit fold behind "See previous" and "+N".
- Nothing jumps. A tile has room for its word from the start, so typing does not push words to another
  line. Tiles slide and resize, and a new tile appears without an animation of its own. Only
  a new sentence brings its tiles in: each one fades, rises and scales up slightly, and
  `playbackEase` eases the whole run out. Typing has its own motion, in `sentence-motion.ts`.
- The boxes of a finished sentence fade out downwards, from the last to the first. Typing never waits
  for them.
- What leaves is gone, and the screen has rested for a moment, before anything new comes in. This
  holds for sentences, onboarding steps and pages. Never overlap the two.
- A finished sentence throws a few pieces of confetti from its last box. A finished story gets
  more. Neither shows when fewer than 60% of the words were typed.
- "See previous" and "+N" are for a sentence that does not fit the screen, by measured room. They never
  show while everything fits.
- Skip moves on by itself. Only the last word of a sentence waits, with a Next button.
- Earlier words fold behind "See previous" only when the sentence takes a lot of room.
- On phones the page fits the screen and the footer hides only while a story is being typed. The
  summary after it scrolls like any page, under the site header in place of the story bar.
- A story longer than `story.maxPartWords` stops between its parts, on a screen of its own.
- Every control in the tools bar is a `raised` button, an icon one too.

- A wrong letter stays in the word, struck through in the accent, and blocks typing until it is
  deleted.

## Text sizes

| Text                             | Classes                                  |
| -------------------------------- | ---------------------------------------- |
| Page title                       | `SitePageHeader`, `text-3xl sm:text-4xl` |
| Section title                    | `text-2xl font-semibold tracking-tight`  |
| Body and controls                | `text-base`, the default                 |
| Quiet lines, such as the version | `text-sm text-(--ink-secondary)`         |

Larger text is only for the home page and the praise after a story. `text-xs` is only for the
line under the logo.

## Choosing a control

- `primary` is the one main action on a screen. Everything beside it is `secondary`, and so is a
  button in a toast, which must not compete with the page.
- `danger` removes something, and always asks first in a `UiDialog`.
- `icon` buttons need an `aria-label`.
- A dialog is for something the person opened, or a warning about what they just did. The app never
  opens one by itself.
- A warning says what stays the same and what changes. Its buttons answer that: go on, or undo.
- A toast is for news from the app that needs an answer, such as a new version. It never shows
  during a story, never acts by itself, and can be closed.
- A word that opens its meaning is a `DictionaryWordChip`, in a list of words the person met, a
  sentence or while typing. It opens where the person is, and never leads to the dictionary page.
- The dictionary page's own word list is an index, not chips: two columns of plain rows, so a
  letter's words can be scanned top to bottom. A change to the chip leaves it alone.
- A lasting state, such as being offline, is a quiet icon and word in the header. On phones only
  the icon shows, and the word stays for screen readers.
- Something a browser may not support is a row in Settings that shows only where it works.

## Phones

- Size by `svh`, never `dvh`, except on the typing screen. `dvh` changes while a phone's address bar
  slides away on scroll, and the footer jumps.
- Check at 375px. Short lines, such as a toast, a header or the version, stay on one line. Shorten
  the words before making the text smaller.
- A tall dialog puts the picture first and its options below, aligned left.
- Text below a card is indented a little, so it lines up with the text in the card.

## Copy

Remove text before adding any. No line that restates what the screen shows. Praise briefly,
with color and a little confetti, not a sentence. Wording follows the
[`writing`](../writing/SKILL.md) skill.

## Loading and motion

- The first page of a visit waits behind `SiteLoadingScreen`. Data that only the
  browser can read goes through `useBrowserData`, with `holdsFirstPage` when the page needs it.
- On later pages, browser-only data must not pop in. Show `UiSkeleton` until the store's `isReady`,
  then the content with `animate-appear`.
- A pressed card or wide row changes color and never shrinks. `press` is only for small controls.
- A page, or an onboarding step, comes in on one timeline (`page-motion.ts`): every part once, in
  reading order, with a fade, a short rise and a scale from 0.98, no smaller. Mark a list or section
  `data-stagger` to split it into parts. Never give a list a stagger of its own.
- One dialog at a time. Every dialog is a `UiDialog`, which refuses to open over another one and
  blocks typing while it is open.
- `UiStatList` takes `is-ready` and rolls from zero.
- Animate size changes that would shift the layout: `useAnimatedHeight` when content changes, and
  `UiExpand` when content opens or closes.
- When a control joins or leaves a row, the others slide to their new place (`AnimeTransitionGroup`), and
  the control fades in after them.
- Use `animate` from `#nanime/utils` for scripted motion. Check `useSettingsStore().isMotionReduced`
  first, so the effects setting and the system setting both work. Transitions, groups and composables
  of nanime need no check: `app.vue` passes the setting on to them.
- Keyboard hints go through `UiKeyHint`, which shows Mac names on a Mac.

## Drawings and dither

- Never hand-draw SVG, except backgrounds and small accents (`SitePageDecoration`). Illustrations are files in `public/illustrations`, shown with
  `UiIllustration`. They take the `--art-*` roles: outlines on light, muted fills on dark.
- Dither always takes the accent (`UiDither`). Use it sparingly, and keep the footer band.
- A selected card is a `UiChoiceCard`, which draws the moving dither over the right 45% of the card. A
  selected story circle is solid accent instead. Never only a tint.
- Custom practice on the Stories page is the one card that keeps the dither without being selected.
- On phones a tapped story opens in place, in the list, with its buttons. Never make someone scroll
  back up to act on what they tapped.
- Icons are `<Icon name="lucide:...">`, with the full name written out.

## Shared pictures

A theme is one entry in `app/utils/share-themes.ts`, and its background is a file in
`public/share/backgrounds`. It names all its own colors and never uses a role of the page, such as
`--ink-primary`, which changes with the page's theme. Themes have no icon unless the owner asks for
one, and a card has at most two accents.

The picture that shows when a page is shared as a link is `app/components/OgImage/Page.takumi.vue`.
It follows the red share theme, and the build draws one for each page that calls `usePageSeo`.

A card's `color-scheme` is `only light` or `only dark`, so Chrome's dark theme for sites does not
darken a light card on a dark page.

## Before handing back

Take screenshots in light and dark, at desktop and phone width, and a film of anything that moves.
`AGENTS.md` has the commands. Check that nothing is clipped or
flashes on reload, and look for the same fault across the whole site.
