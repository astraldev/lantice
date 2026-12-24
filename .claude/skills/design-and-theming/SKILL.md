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
- One layout grid: `app/layouts/default.vue` sets the width and padding, and
  `SitePageHeader` places the title. Do not add page-level padding of your own.
- Nothing squeezed. A title gets its own line, with a back button above or below it. Space
  groups apart, and use a card grid instead of leaving a wide empty side.
- Switch rows put the label left and the switch right, so switches line up.
- Select arrows sit away from the edge. Buttons show a pointer cursor.
- Headings are semibold, labels medium, everything else regular. Secondary lines such as
  "Last updated" are smaller and quieter than the text around them.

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

## Before handing back

Take screenshots in light and dark, at desktop and phone width. Check that nothing is clipped or
flashes on reload, and look for the same fault across the whole site.
