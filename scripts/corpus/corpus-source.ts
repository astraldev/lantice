import * as v from 'valibot'

import type { Story } from '#shared/types/corpus.ts'

import { httpsUrl, requiredText } from './field-schemas.ts'

interface StoryCollection {
  dataset: string
  attributionUrl: string
}

/** One collection of stories. */
export interface CorpusSource {
  /** The entry of this source in `manifest.json`. */
  readonly settings: StoryCollection
  /** Read the stories. */
  load(): Promise<Story[]>
}

/** The constructor validates the entry in `manifest.json`, and throws when it is invalid. */
export type CorpusSourceClass = new (settings: unknown) => CorpusSource

/** Credit for the whole collection. A story can link to its own page instead. */
export const collectionEntries = { dataset: requiredText, attributionUrl: httpsUrl }

/** What `manifest.json` holds: where the stories come from, and which ones to leave out. */
export const corpusSettingsSchema = v.strictObject({
  /** Settings by source name. Each source validates its own settings. */
  sources: v.record(v.string(), v.unknown()),
  /**
   * Ids of stories to leave out, because a wrong or loose translation would reject correct
   * answers.
   */
  poorTranslations: v.array(requiredText),
})
