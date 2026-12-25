import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import * as v from 'valibot'

const Params = v.object({ name: v.picklist(['privacy', 'terms']) })
const Details = v.object({
  title: v.string(),
  description: v.string(),
  updated: v.string(),
})

/**
 * Parse a legal document on the server, so the browser does not download the Markdown parser.
 */
export default defineEventHandler(async (event) => {
  const { name } = await getValidatedRouterParams(event, v.parser(Params))
  const markdown = await useStorage<string>('assets:legal').getItem(`${name}.md`)
  if (!markdown) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  }
  const { body, data, toc } = await parseMarkdown(markdown)
  return { ...v.parse(Details, data), body, sections: toc?.links ?? [] }
})
