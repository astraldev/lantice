import * as v from 'valibot'
import { FreeDictionary } from '~~/server/providers/free-dictionary'
import { lookUpWord } from '~~/server/utils/look-up-word'

import { ENGLISH, SUPPORTED_LANGUAGES } from '#shared/data/languages'

const Params = v.object({
  lang: v.picklist([ENGLISH, ...SUPPORTED_LANGUAGES].map((entry) => entry.code)),
})
const Query = v.object({
  word: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(60)),
})

/** Explain a word in English. Answers are cached by the route rule in `nuxt.config.ts`. */
export default defineEventHandler(async (event) => {
  const params = await getValidatedRouterParams(event, v.parser(Params))
  const query = await getValidatedQuery(event, v.parser(Query))
  const provider = new FreeDictionary(useRuntimeConfig(event).dictionary)
  return lookUpWord({ provider, word: query.word, language: params.lang })
})
