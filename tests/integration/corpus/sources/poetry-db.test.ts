import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { PoetryDb } from '#scripts/corpus/sources/poetry-db.ts'

const poem = { id: 'the-moon', title: 'The Moon', author: 'A. Poet', level: 'A2' } as const
const settings = {
  dataset: 'Test poems',
  attributionUrl: 'https://example.com',
  poems: [poem],
}

let folder = ''
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'poems-'))
})
afterEach(async () => {
  await rm(folder, { recursive: true, force: true })
})

async function savePoem(file: unknown) {
  await writeFile(join(folder, 'the-moon.json'), JSON.stringify(file))
}

describe('PoetryDb', () => {
  it('gives a story for each translation of a poem', async () => {
    await savePoem({
      lines: ['The moon has a face.'],
      translations: { fr: { title: 'La lune', lines: ['La lune a un visage.'] } },
    })
    expect(await new PoetryDb(settings, folder).load()).toMatchObject([
      {
        id: 'fr-poem-the-moon',
        level: 'A2',
        title: 'La lune',
        sourceTitle: 'The Moon',
        source: { attributionUrl: 'https://example.com/author,title/A.%20Poet;The%20Moon' },
        sentences: [
          { sourceText: 'The moon has a face.', targetText: 'La lune a un visage.' },
        ],
      },
    ])
  })

  it('rejects a translation that lost a line', async () => {
    await savePoem({
      lines: ['One,', 'two.'],
      translations: { fr: { title: 'T', lines: ['Un'] } },
    })
    await expect(new PoetryDb(settings, folder).load()).rejects.toThrow(/number of lines/)
  })
})
