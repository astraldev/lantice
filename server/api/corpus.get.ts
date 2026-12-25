import manifest from '~~/public/corpus/manifest.json'

/** Return story counts and sources. The build cannot fetch the app's own public files. */
export default defineEventHandler(() => manifest)
