import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import type { CefrLevel, LanguageCode, Story, StoryListItem } from '~~/shared/types/corpus'

/** Words to type in one sentence. */
export function listWords(story: Story, sentenceIndex: number): string[] {
  return story.sentences[sentenceIndex]?.tokens.map((token) => token.text) ?? []
}

/** Words to type in the whole story. */
export function listAllWords(story: Story): string[] {
  return story.sentences.flatMap((_, index) => listWords(story, index))
}

/** Drives the app through its `data-action` and `data-view` tags, never its looks or wording. */
export class App {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  /** Something a person presses or types in. `value` picks one out of a list. */
  action(name: string, value?: string): Locator {
    return this.locate('data-action', name, value)
  }

  /** Something a person reads. `value` picks one out of a list. */
  view(name: string, value?: string): Locator {
    return this.locate('data-view', name, value)
  }

  /** Numbers of a statistic, before they are formatted. */
  async readStat(id: string): Promise<number[]> {
    const parts = this.view('stat', id).locator('[data-amount]')
    const amounts = await parts.evaluateAll((items) =>
      items.map((item) => Number(item.getAttribute('data-amount'))),
    )
    return amounts
  }

  /** Words of the current sentence in one state, such as `completed`. */
  words(state: string): Locator {
    return this.page.locator(`[data-view="word"][data-state="${state}"]`)
  }

  /** Open a page and wait until a person can use it. */
  async open(path: string) {
    await this.page.goto(path)
    await this.waitUntilReady()
  }

  async waitUntilReady() {
    await this.page.waitForFunction(
      () => 'useNuxtApp' in window && !window.useNuxtApp?.().isHydrating,
    )
    await expect(this.view('loading-screen')).toHaveCount(0)
  }

  /** Stories of a level, easiest first. */
  async listStories(language: LanguageCode, level: CefrLevel): Promise<StoryListItem[]> {
    const response = await this.page.request.get(
      `/corpus/${language}/${level.toLowerCase()}/index.json`,
    )
    return response.json()
  }

  async readStory(item: StoryListItem): Promise<Story> {
    const response = await this.page.request.get(
      `/corpus/${item.language}/${item.level.toLowerCase()}/${item.id}.json`,
    )
    return response.json()
  }

  /** Change the level of the saved course. */
  async pickLevel(level: CefrLevel) {
    await this.open('/onboarding?step=3')
    await this.action('pick-level', level).click()
  }

  /** Open a story of a level, the easiest unless `position` says otherwise. */
  async startStory(language: LanguageCode, level: CefrLevel, position = 0): Promise<Story> {
    const item = (await this.listStories(language, level)).at(position)
    if (!item) {
      throw new Error(`No story ${position} in ${language} ${level}`)
    }
    await this.open(`/practice/${language}/${level.toLowerCase()}?story=${item.id}`)
    await expect(this.action('type-word')).toBeFocused()
    return this.readStory(item)
  }

  /** Type into the story, one key at a time. */
  async type(text: string) {
    await this.action('type-word').pressSequentially(text)
  }

  /** Type words with a space after each, the way a person does. */
  async typeWords(words: string[]) {
    for (const word of words) {
      await this.type(`${word} `)
    }
  }

  /** Skip words with the keyboard. The last word of a sentence takes a second press to move on. */
  async skipWords(count: number) {
    for (let skipped = 0; skipped < count; skipped += 1) {
      await this.action('type-word').press('Tab')
      if (await this.action('next-sentence').isVisible()) {
        await this.action('type-word').press('Tab')
      }
    }
  }

  private locate(attribute: string, name: string, value?: string): Locator {
    const selector = `[${attribute}="${name}"]`
    return this.page.locator(
      value === undefined ? selector : `${selector}[data-value=${JSON.stringify(value)}]`,
    )
  }
}
