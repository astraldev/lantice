function formatSense(index: number) {
  return {
    definition: `meaning ${index} of the word, with a few more words to explain it`,
    tags: ['transitive'],
    examples: ['A sentence that uses the word.', 'Another sentence that uses the word.'],
    quotes: [],
    synonyms: ['first', 'second'],
    antonyms: [],
    subsenses: [{ definition: 'a narrower meaning', tags: ['rare'], examples: [] }],
  }
}

/** A long answer, about 60 kB like the longest ones, whose verb leads to a base form. */
export function formatDictionaryPage(word: string): string {
  const isForm = word.startsWith('form')
  const forms = Array.from({ length: 90 }, (_, index) => ({
    word: `${word}${index}`,
    tags: ['indicative', 'singular', 'present'],
  }))
  const entry = (partOfSpeech: string) => ({
    language: { code: 'fr', name: 'French' },
    partOfSpeech,
    pronunciations: [{ type: 'ipa', text: `/${word}/`, tags: [] }],
    forms,
    senses: isForm
      ? [{ ...formatSense(0), definition: `inflection of base${word}:`, tags: ['form of'] }]
      : Array.from({ length: 20 }, (_, index) => formatSense(index)),
    synonyms: [],
    antonyms: [],
  })
  return JSON.stringify({
    word,
    entries: ['verb', 'noun', 'adjective', 'adverb', 'pronoun', 'name'].map(entry),
    source: { url: `https://en.wiktionary.org/wiki/${word}` },
  })
}
