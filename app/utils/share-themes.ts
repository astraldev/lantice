export interface ShareTheme {
  /** Name in code and tests. */
  id: string
  /** Name for screen readers. */
  label: string
  /** Icon on the card, and on the button that picks the theme. @default none */
  icon?: string
  /** Which colors the drawing uses. */
  scheme: 'light' | 'dark'
  /** CSS background of the card. */
  background: string
  /**
   * Picture in `public/share/backgrounds` that covers the background, with its extension.
   * @default none
   */
  image?: string
  /** CSS color of the text. */
  text: string
  /** Color of the squiggle and the icon. */
  accent: string
  /** Color of the book and other bright parts of the drawing. @default the app's accent */
  drawing?: string
}

const CREAM = 'oklch(98% 0.01 80)'

/** Themes of a shared picture, in display order. The first one is picked at the start. */
export const SHARE_THEMES: [ShareTheme, ...ShareTheme[]] = [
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
]

/** Create the style that gives a card and its drawing the colors of a theme. */
export function createShareThemeStyle(theme: ShareTheme) {
  const image = theme.image ? `url('/share/backgrounds/${theme.image}') center / cover` : ''

  return {
    // `only` stops Chrome's automatic dark theme from darkening a light card.
    colorScheme: `only ${theme.scheme}`,
    background: `${image} ${theme.background}`,
    color: theme.text,
    '--share-accent': theme.accent,
    '--art-paper': theme.drawing,
    '--art-accent': theme.drawing,
  }
}
