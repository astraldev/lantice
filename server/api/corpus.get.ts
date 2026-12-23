import manifest from '~~/public/corpus/manifest.json'

/** Story counts and sources. Lets the server render them without fetching its own public files. */
export default defineEventHandler(() => manifest)
