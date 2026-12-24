/**
 * Every page is a static file, so an address that reaches the server is an API route or unknown.
 * During a deploy a new file can be unknown for a second, so the answer is never saved.
 */
export default defineEventHandler((event) => {
  if (import.meta.dev || import.meta.prerender || /^\/(api\/|_ws)/.test(event.path)) {
    return
  }
  setResponseStatus(event, 404)
  setResponseHeader(event, 'cache-control', 'no-store')
  return 'Not found'
})
