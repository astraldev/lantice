import type { CefrLevel } from '#shared/types/corpus.ts'

interface CefrLevelDescriptor {
  /** CEFR band. */
  code: CefrLevel
  /** Plain-language name. */
  label: string
  /** Reading difficulty in one sentence. */
  summary: string
}

/** Levels from easiest to hardest. */
export const CEFR_LEVELS: CefrLevelDescriptor[] = [
  {
    code: 'A0',
    label: 'Starter',
    summary: 'First words and very short sentences.',
  },
  {
    code: 'A1',
    label: 'Beginner',
    summary: 'Short sentences with everyday words.',
  },
  {
    code: 'A2',
    label: 'Elementary',
    summary: 'Stories about daily life, with simple past and future.',
  },
  {
    code: 'B1',
    label: 'Intermediate',
    summary: 'Longer stories about familiar topics.',
  },
  {
    code: 'B2',
    label: 'Upper intermediate',
    summary: 'The longest stories, with idioms.',
  },
]
