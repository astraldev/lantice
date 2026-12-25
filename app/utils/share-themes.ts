/** Colors of the parts of a drawing, the `--art-*` roles. */
type DrawingColors = Record<
  'ink' | 'skin' | 'cloth' | 'shade' | 'paper' | 'leaf' | 'pot' | 'accent',
  string
>

export interface ShareTheme {
  /** Name in code and tests. */
  id: string
  /** Name for screen readers. */
  label: string
  /** Icon on the card, and on the button that picks the theme. @default none */
  icon?: string
  /** Whether the card is light or dark, for the browser. */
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
  /** Colors of the drawing. */
  drawing: DrawingColors
}

/**
 * Themes of a shared picture, in display order. The first one is picked at the start. A theme
 * names all its colors, because the app's own ones follow the page and not the card.
 */
export const SHARE_THEMES: [ShareTheme, ...ShareTheme[]] = [
  {
    id: 'red',
    label: 'Red',
    scheme: 'light',
    background: '#ce3126',
    text: '#fcf8f1',
    accent: '#fcf8f1',
    drawing: {
      ink: '#24180c',
      skin: 'transparent',
      cloth: 'transparent',
      shade: 'transparent',
      paper: '#fcf8f1',
      leaf: 'transparent',
      pot: 'transparent',
      accent: '#fcf8f1',
    },
  },
  {
    id: 'yellow',
    label: 'Yellow',
    scheme: 'light',
    background: '#f1c961',
    image: 'sun.png',
    text: '#24180c',
    accent: '#b02018',
    drawing: {
      ink: '#24180c',
      skin: 'transparent',
      cloth: 'transparent',
      shade: 'transparent',
      paper: 'transparent',
      leaf: 'transparent',
      pot: 'transparent',
      accent: '#ce3126',
    },
  },
  {
    id: 'paper',
    label: 'Paper',
    scheme: 'light',
    background: '#f5efe9',
    image: 'wave.png',
    text: '#24180c',
    accent: '#ce3126',
    drawing: {
      ink: '#24180c',
      skin: 'transparent',
      cloth: 'transparent',
      shade: 'transparent',
      paper: 'transparent',
      leaf: 'transparent',
      pot: 'transparent',
      accent: '#ce3126',
    },
  },
  {
    id: 'night',
    label: 'Night',
    scheme: 'dark',
    background: '#191d1d',
    text: '#d7dcdc',
    accent: '#ea8e80',
    drawing: {
      ink: '#1e2323',
      skin: '#906b58',
      cloth: '#3f5152',
      shade: '#283333',
      paper: '#a49d92',
      leaf: '#3c5b46',
      pot: '#795d3c',
      accent: '#81332a',
    },
  },
  {
    id: 'christmas',
    label: 'Christmas',
    scheme: 'dark',
    background: '#1c4a34',
    image: 'snow.png',
    text: '#fcf8f1',
    accent: '#f1c961',
    drawing: {
      ink: '#10271b',
      skin: '#a5765f',
      cloth: '#ce3126',
      shade: '#0f2a1c',
      paper: '#fcf8f1',
      leaf: '#35694f',
      pot: '#795d3c',
      accent: '#f1c961',
    },
  },
]

/** Create the style that gives a card and its drawing the colors of a theme. */
export function createShareThemeStyle(theme: ShareTheme) {
  const image = theme.image ? `url('/share/backgrounds/${theme.image}') center / cover` : ''
  const drawing = Object.entries(theme.drawing).map(([part, color]) => [
    `--art-${part}`,
    color,
  ])

  return {
    // `only` stops Chrome's automatic dark theme from darkening a light card.
    colorScheme: `only ${theme.scheme}`,
    background: `${image} ${theme.background}`,
    color: theme.text,
    '--share-accent': theme.accent,
    ...Object.fromEntries(drawing),
  }
}
