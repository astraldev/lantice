import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import * as v from 'valibot'

import { requiredText } from '#scripts/corpus/field-schemas.ts'
import type { LanguageCode } from '#shared/types/corpus.ts'

const booksSchema = v.record(
  v.pipe(v.string(), v.regex(/^\d{4}$/)),
  v.strictObject({
    title: requiredText,
    /** One text for each page of the English book. */
    pages: v.pipe(v.array(requiredText), v.minLength(1)),
  }),
)

/** The books we translated into a language ourselves, by book number. */
export async function readOwnTranslations(
  language: LanguageCode,
): Promise<v.InferOutput<typeof booksSchema>> {
  const path = resolve(import.meta.dirname, `../../translations/${language}.json`)
  return v.parse(booksSchema, JSON.parse(await readFile(path, 'utf8')))
}
