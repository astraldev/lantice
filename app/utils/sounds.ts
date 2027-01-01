/** Sounds for a finished sentence. Each but `off` has a file with its name in `public/sounds`. */
export type Sound = 'off' | 'bell' | 'marimba' | 'soft'

export const SOUNDS: { value: Sound; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'bell', label: 'Bell' },
  { value: 'marimba', label: 'Marimba' },
  { value: 'soft', label: 'Soft' },
]
