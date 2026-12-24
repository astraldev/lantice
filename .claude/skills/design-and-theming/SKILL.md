---
name: design-and-theming
description: The visual rules of this app and where colors, spacing and motion come from. Use before building or restyling any page, component, dialog, control, illustration or animation, before changing colors, and when fixing layout, contrast or loading flashes.
---

# Design and theming

Flat and calm. One red accent, soft fills, little text. General CSS, motion and accessibility
rules are in [`code-writing/references/css-and-html.md`](../code-writing/references/css-and-html.md).

## Color

- Every color is a role in `app/assets/css/theme.css`. Components use `text-(--ink-secondary)`,
  `bg-(--surface-subtle)` and so on.
- Tailwind's own colors are switched off in `main.css`, so `bg-blue-500` does nothing. Only
  `white` and `black` stay, for the switch thumb and the dim layer behind a dialog.
- One accent, set by `--accent-hue`. Green (`--correct`) means correct or finished. No blue,
  teal, purple or pink.
- Dark mode is neutral charcoal with a slight cool tint and off-white text. No brown or red
  tint on dark surfaces, and no pure white.
- No bright borders or rings. Separate with a soft fill or a tinted selection.

## Shape and layout

- Reuse the utilities in `app/assets/css/main.css`: `panel` (dialogs), `stage` (live demo),
  `tile` (pressable block), `divider` (short solid line above a section), `raised` (two-tone
  button), `field` (inputs and selects).
- Use `ui/` components first: `UiButton`, `UiSwitch`, `UiSelect`, `UiDialog`, `UiChoiceCard`,
  `UiStatList`, `UiSkeleton`, `UiDither`, `UiKeyHint`.
- Corners: controls and fields are `rounded-2xl`, sheets and blocks 1.5rem through `panel`,
  `stage` and `tile`, and discs `rounded-full`.
- Sizes come from Tailwind's scale: `w-140`, not `w-[560px]`.
- Only things that float above the page have a shadow, such as `SiteUpdateToast`.
- The typing tools sit in a `panel` bar that is `sticky` at the bottom of the page.
- On a phone with little height, such as one with its keyboard open, the typing screen fits the
  screen and the page never scrolls, so the keyboard can't push anything away. The `compact`
  variant in `main.css` holds these rules: the header folds to a progress ring that opens the
  details, the picture and the previous sentence hide, and the story and the words scroll in
  their own boxes. A tall phone looks as it always has.
- Nothing on the typing screen jumps. Tiles that move or change size slide and resize, and a
  new tile appears in place without an animation of its own.
- One layout grid: `app/layouts/default.vue` sets the width and padding, and
  `SitePageHeader` places the title. Do not add page-level padding of your own.
- Nothing squeezed. A title gets its own line, with a back button above or below it. Space
  groups apart, and use a card grid instead of leaving a wide empty side.
- Switch rows put the label left and the switch right, so switches line up.
- Select arrows sit away from the edge. Buttons show a pointer cursor.
- Headings are semibold, labels medium, everything else regular. Secondary lines such as
  "Last updated" are smaller and quieter than the text around them.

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
- A dialog is for something the person opened. The app itself never opens one.
- A toast is for news from the app that needs an answer, such as a new version. It never shows
  during a story, never acts by itself, and can be closed.
- A lasting state, such as being offline, is a quiet icon and word in the header. On phones only
  the icon shows, and the word stays for screen readers.
- Something a browser may not support is a row in Settings that shows only where it works.

## Phones

- Check at 375px. Short lines, such as a toast, a header or the version, stay on one line. Shorten
  the words before making the text smaller.
- A tall dialog puts the picture first and its options below, aligned left.
- Text below a card is indented a little, so it lines up with the text in the card.

## Copy

Remove text before adding any. No line that restates what the screen shows. Praise briefly,
with color and a little confetti, not a sentence. Wording follows the
[`writing`](../writing/SKILL.md) skill.

## Loading and motion

- The first page of a visit waits behind `SiteLoadingScreen`. Data that a page fetches in the
  browser calls `useFirstLoadStore().waitFor()`, as `useCorpus.ts` does.
- On later pages, browser-only data must not pop in. Use the store's `isReady`:

```vue
<UiSkeleton v-if="!isReady" :count="3" shape-class="h-24 rounded-2xl" />
<ProfileStoryList v-else :sessions="recentSessions" class="animate-appear" />
```

- `UiStatList` takes `is-ready` and rolls from zero.
- Animate size changes that would shift the layout (`useAnimatedHeight`).
- Use `animate` from `#nanime/utils` for scripted motion. Check `useEffectsStore().isReduced`
  first, so the effects setting and the system setting both work.
- Keyboard hints go through `UiKeyHint`, which shows Mac names on a Mac.

## Drawings and dither

- Never hand-draw SVG, except backgrounds and small accents (`SitePageAccents`, which stays
  fixed to the window). Illustrations are files in `public/illustrations`, shown with
  `UiIllustration`. They take the `--art-*` roles: outlines on light, muted fills on dark.
- Dither always takes the accent (`UiDither`). Use it sparingly, and keep the footer band.
- Icons are `<Icon name="lucide:...">`.

## Shared pictures

A theme is one entry in `app/utils/share-themes.ts`, and its background is a file in
`public/share/backgrounds`. Themes have no icon unless the owner asks for one, and a card has at
most two accents.

The picture that shows when a page is shared as a link is `app/components/OgImage/Page.takumi.vue`.
It follows the red share theme, and the build draws one for each page that calls `usePageSeo`.

## Before handing back

Take screenshots in light and dark, at desktop and phone width. Check that nothing is clipped or
flashes on reload, and look for the same fault across the whole site.
