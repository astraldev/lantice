import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { Story } from '#shared/types/corpus.ts'

/** Read every story that `writeCorpus` wrote to `folder`. */
export async function loadStories(folder: string): Promise<Story[]> {
  const names = (await readdir(folder, { recursive: true })).toSorted()
  const paths = names.filter((name) => /^\w+\/\w+\/(?!index\.json).+\.json$/.test(name))
  return Promise.all(
    paths.map(async (path) => JSON.parse(await readFile(join(folder, path), 'utf8'))),
  )
}
