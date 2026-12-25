/**
 * All pages are static files, so a URL that reaches the server is an API route or does not
 * exist. A new file can be missing for a second during a deploy, so the 404 is not cached.
 */
export default defineEventHandler((event) => {
  if (import.meta.dev || import.meta.prerender || /^\/(api\/|_ws)/.test(event.path)) {
    return
  }
  setResponseStatus(event, 404)
  setResponseHeader(event, 'cache-control', 'no-store')
  return 'Not found'
})
