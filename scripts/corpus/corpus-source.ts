import * as v from 'valibot'

import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '../../shared/data/languages.ts'
import type { Story } from '../../shared/types/corpus.ts'

const text = v.pipe(v.string(), v.minLength(1))
const httpsUrl = v.pipe(v.string(), v.url(), v.startsWith('https://'))

/** Credit for the whole collection. A story can name its own page instead. */
const collection = { dataset: text, attributionUrl: httpsUrl }
const folder = { repository: text, folder: text }

/** What `manifest.json` holds: where the stories come from, and which ones to leave out. */
export const corpusSettingsSchema = v.strictObject({
  sources: v.strictObject({
    meloLingua: v.strictObject({ ...collection, downloadUrl: httpsUrl }),
    globalStorybooks: v.strictObject({
      ...collection,
      /** GitHub account that owns the repositories. */
      owner: text,
      english: v.strictObject(folder),
      translations: v.array(
        v.strictObject({
          ...folder,
          language: v.picklist(SUPPORTED_LANGUAGES.map((entry) => entry.code)),
          /** Levels to keep, when another source covers the rest. */
          levels: v.optional(v.array(v.picklist(CEFR_LEVELS.map((entry) => entry.code)))),
        }),
      ),
    }),
  }),
  /** Ids of stories with wrong, missing or loose sentences, where a fair answer would not count. */
  poorTranslations: v.array(text),
})

export type SourceSettings = v.InferOutput<typeof corpusSettingsSchema>['sources']

/** One collection of stories. */
export interface CorpusSource {
  /** Its entry in `manifest.json`. */
  readonly settings: SourceSettings[keyof SourceSettings]
  /** Download the stories. */
  load(): Promise<Story[]>
}
