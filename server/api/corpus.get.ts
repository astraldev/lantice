import manifest from '~~/public/corpus/manifest.json'

/** Story counts and sources. Lets the build render them without fetching the app's own public files. */
export default defineEventHandler(() => manifest)
