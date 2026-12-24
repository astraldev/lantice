/** Let pages connect to the sync relay when it runs on another host. */
export default defineNitroPlugin((nitroApp) => {
  const { relayUrl } = useRuntimeConfig().public
  if (!relayUrl) {
    return
  }
  const connectSources = ["'self'", new URL(relayUrl).origin]
  nitroApp.hooks.hook('nuxt-security:routeRules', (rules) => {
    rules['/**'] = defuReplaceArray(
      { headers: { contentSecurityPolicy: { 'connect-src': connectSources } } },
      rules['/**'],
    )
  })
})
