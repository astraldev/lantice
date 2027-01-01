/** Colors the app can take. `theme.css` holds the hue of each. */
export const ACCENTS = [
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
  { value: 'purple', label: 'Purple' },
] as const

export type Accent = (typeof ACCENTS)[number]['value']
