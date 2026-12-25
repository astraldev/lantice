import { describe, expect, it } from 'vitest'

import {
  parseGlobalStorybookPair,
  parseStorybook,
} from '#scripts/corpus/sources/global-storybooks/storybook-pair.ts'

const arabic =
  '# الرجل الطويل\n##\nكان معوله قصيرا جدا\n##\nووسّع باب منزله\n##\n* License: [CC-BY]'
const english =
  '# A very tall man\n##\nHis hoe was too short.\n##\nHe widened his doorway.\n##\n* License: [CC-BY]'

function pair(targetMarkdown = arabic, englishMarkdown = english) {
  return parseGlobalStorybookPair({
    dataset: 'Test books',
    idPrefix: 'gasp',
    storyNumber: '0001',
    language: 'ar',
    folderUrl: 'https://github.com/global-asp/global-asp/tree/master/ar',
    target: parseStorybook(targetMarkdown),
    english: parseStorybook(englishMarkdown),
  })
}

describe('parseGlobalStorybookPair', () => {
  it('pairs each page with its English page', () => {
    const story = pair()
    expect(story).toMatchObject({
      id: 'ar-gasp-0001-a-very-tall-man',
      dir: 'rtl',
      title: 'الرجل الطويل',
      source: { license: 'CC-BY-4.0' },
      sentences: [
        { sourceText: 'His hoe was too short.', targetText: 'كان معوله قصيرا جدا' },
        { sourceText: 'He widened his doorway.' },
      ],
    })
  })

  it('moves an exclamation mark typed in front of Arabic text to its end', () => {
    const story = pair(arabic.replace('كان معوله', '!كان معوله').replace('الرجل', '!الرجل'))
    expect(story?.title).toBe('الرجل الطويل!')
    expect(story?.sentences[0]?.targetText).toBe('كان معوله قصيرا جدا!')
  })

  it('files a book with only a few words per page under the starter level', () => {
    expect(pair()?.level).toBe('A0')
  })

  it('files a book with a longer page under a higher level', () => {
    const longPage = 'He looked for a very long time at the small door of his house.'
    const longer = english.replace('He widened his doorway.', longPage)
    expect(pair(arabic, longer)?.level).toBe('A1')
  })
})
