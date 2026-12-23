import { CEFR_LEVELS, SUPPORTED_LANGUAGES } from '../../shared/data/languages.ts'
import type {
  CorpusLanguage,
  CorpusManifest,
  Story,
  StoryListItem,
  StorySource,
} from '../../shared/types/corpus.ts'
import { STORYBOOKS_DATASET, STORYBOOKS_URL } from './global-storybooks.ts'
import { MELOLINGUA_SOURCE } from './melo-lingua.ts'

/** Count stories per language and level, and list the collections to credit. */
export function buildManifest(stories: Story[]): CorpusManifest {
  const sources = new Map<string, StorySource>()
  const languages: CorpusLanguage[] = []

  for (const { code } of SUPPORTED_LANGUAGES) {
    const own = stories.filter((story) => story.language === code)
    if (own.length === 0) {
      continue
    }
    const levels = CEFR_LEVELS.map((entry) => ({
      level: entry.code,
      storyCount: own.filter((story) => story.level === entry.code).length,
    })).filter((entry) => entry.storyCount > 0)
    languages.push({ code, storyCount: own.length, levels })
    for (const { source } of own) {
      sources.set(`${source.dataset}:${source.license}`, {
        ...source,
        attributionUrl:
          source.dataset === STORYBOOKS_DATASET
            ? STORYBOOKS_URL
            : MELOLINGUA_SOURCE.attributionUrl,
      })
    }
  }
  return { sources: [...sources.values()], languages }
}

/** Describe a story without its sentences, for level lists. */
export function summarizeStory(story: Story): StoryListItem {
  const { sentences, source: _source, sourceTitle: _sourceTitle, ...details } = story
  return { ...details, sentenceCount: sentences.length }
}
