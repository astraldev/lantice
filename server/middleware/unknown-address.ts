/** Every page is a static file, so an address that reaches the server is an API route or unknown. */
export default defineEventHandler((event) => {
  if (import.meta.dev || import.meta.prerender || /^\/(api\/|_ws)/.test(event.path)) {
    return
  }
  setResponseStatus(event, 404)
  return 'Not found'
})
