import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import * as v from 'valibot'

const paramsSchema = v.object({ name: v.picklist(['privacy', 'terms']) })
const detailsSchema = v.object({
  title: v.string(),
  description: v.string(),
  updated: v.string(),
})

/** Parse a legal document here, so the browser never downloads the markdown parser. */
export default defineEventHandler(async (event) => {
  const { name } = await getValidatedRouterParams(event, v.parser(paramsSchema))
  const markdown = await useStorage<string>('assets:legal').getItem(`${name}.md`)
  if (!markdown) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  }
  const { body, data, toc } = await parseMarkdown(markdown)
  return { ...v.parse(detailsSchema, data), body, sections: toc?.links ?? [] }
})
