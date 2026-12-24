import * as v from 'valibot'
import { getDictionary } from '~~/server/utils/dictionary/dictionary'
import { WordLookup } from '~~/server/utils/dictionary/word-lookup'

import { ENGLISH, SUPPORTED_LANGUAGES } from '#shared/data/languages'

const Params = v.object({
  lang: v.picklist([ENGLISH, ...SUPPORTED_LANGUAGES].map((entry) => entry.code)),
})
const Query = v.object({
  word: v.pipe(v.string(), v.trim(), v.maxLength(60), v.regex(/\p{L}/u)),
})

/** Explain a word in English. */
export default defineEventHandler(async (event) => {
  const { lang } = await getValidatedRouterParams(event, v.parser(Params))
  const { word } = await getValidatedQuery(event, v.parser(Query))

  const entries = await new WordLookup(getDictionary(), lang)
    .explain(word)
    .catch((cause: unknown) => {
      // `unhandled` logs the cause and keeps it out of the answer.
      throw createError({
        statusCode: 502,
        statusMessage: 'Dictionary unavailable',
        unhandled: true,
        cause,
      })
    })

  // Set once there is an answer, so the edge never keeps a failure.
  const { cacheSeconds } = useRuntimeConfig(event).dictionary
  setResponseHeaders(event, {
    'cache-control': `public, max-age=${cacheSeconds}`,
    'cdn-cache-control': `public, max-age=${cacheSeconds}`,
  })
  return entries
})
