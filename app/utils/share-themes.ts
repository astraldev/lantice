export interface ShareTheme {
  id: string
  label: string
  /** Shown in the dot that picks the theme, and drawn on the card. @default none */
  icon?: string
  /** Whether the drawing uses its light or its dark colors. */
  scheme: 'light' | 'dark'
  background: string
  /** Picture in `public/share/backgrounds` that covers the background, with its extension. @default none */
  image?: string
  text: string
  /** Color of the squiggle, and of the icon when there is one. */
  accent: string
  /** Color of the book and other bright parts of the drawing. @default the app's accent */
  drawing?: string
}

const CREAM = 'oklch(98% 0.01 80)'

/** Themes of a shared picture, in display order. The first one is picked at the start. */
export const SHARE_THEMES = [
  {
    id: 'red',
    label: 'Red',
    scheme: 'light',
    background: 'var(--accent-fill)',
    text: 'var(--accent-ink)',
    accent: CREAM,
    drawing: CREAM,
  },
  {
    id: 'yellow',
    label: 'Yellow',
    scheme: 'light',
    background: 'oklch(85% 0.13 88)',
    image: 'sun.png',
    text: 'var(--ink-primary)',
    accent: 'var(--accent)',
  },
  {
    id: 'paper',
    label: 'Paper',
    scheme: 'light',
    background: 'var(--surface-subtle)',
    image: 'wave.png',
    text: 'var(--ink-primary)',
    accent: 'var(--accent-fill)',
  },
  {
    id: 'night',
    label: 'Night',
    scheme: 'dark',
    background: 'var(--surface-subtle)',
    text: 'var(--ink-primary)',
    accent: 'var(--accent)',
  },
] as const satisfies readonly ShareTheme[]

/** Style that gives an element, and the drawing inside it, the colors of a theme. */
export function createShareThemeStyle(theme: ShareTheme) {
  const image = theme.image ? `url('/share/backgrounds/${theme.image}') center / cover` : ''

  return {
    // `only` keeps Chrome's dark theme for sites from darkening a light card on a dark page.
    colorScheme: `only ${theme.scheme}`,
    background: `${image} ${theme.background}`,
    color: theme.text,
    '--share-accent': theme.accent,
    '--art-paper': theme.drawing,
    '--art-accent': theme.drawing,
  }
}
