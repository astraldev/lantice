import type { Story } from '../types/corpus'

/** Starter A1 French story used to scaffold the translation typing screen. */
export const SAMPLE_FRENCH_STORY: Story = {
  id: 'fr-a1-morning-cafe',
  language: 'fr',
  languageLabel: 'French',
  level: 'A1',
  title: 'Un matin au café',
  sourceTitle: 'A morning at the café',
  wordCount: 30,
  accents: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'ù', 'û', 'ô', 'î', 'ï', 'œ'],
  source: {
    dataset: 'Starter preview (Phase 1 replaces with MeloLingua corpus)',
    license: 'CC0-1.0',
    attributionUrl:
      'https://huggingface.co/datasets/ismaelfi/melolingua-cefr-graded-multilingual-stories',
  },
  sentences: [
    {
      index: 0,
      paragraphIndex: 0,
      sourceText: 'Claire walks to the small café near the square.',
      targetText: 'Claire marche vers le petit café près de la place.',
      tokens: [
        { index: 0, text: 'Claire', gloss: 'Claire' },
        { index: 1, text: 'marche', gloss: 'walks' },
        { index: 2, text: 'vers', gloss: 'toward' },
        { index: 3, text: 'le', gloss: 'the (masc.)' },
        { index: 4, text: 'petit', gloss: 'small' },
        { index: 5, text: 'café', gloss: 'café' },
        { index: 6, text: 'près', gloss: 'near' },
        { index: 7, text: 'de', gloss: 'of / from' },
        { index: 8, text: 'la', gloss: 'the (fem.)' },
        { index: 9, text: 'place', trailingPunct: '.', gloss: 'square' },
      ],
    },
    {
      index: 1,
      paragraphIndex: 0,
      sourceText: 'The morning is fresh and the street is quiet.',
      targetText: 'Le matin est frais et la rue est calme.',
      tokens: [
        { index: 0, text: 'Le', gloss: 'the' },
        { index: 1, text: 'matin', gloss: 'morning' },
        { index: 2, text: 'est', gloss: 'is' },
        { index: 3, text: 'frais', gloss: 'fresh / cool' },
        { index: 4, text: 'et', gloss: 'and' },
        { index: 5, text: 'la', gloss: 'the' },
        { index: 6, text: 'rue', gloss: 'street' },
        { index: 7, text: 'est', gloss: 'is' },
        { index: 8, text: 'calme', trailingPunct: '.', gloss: 'quiet' },
      ],
    },
    {
      index: 2,
      paragraphIndex: 1,
      sourceText: 'She opens a book beside the window.',
      targetText: 'Elle ouvre un livre près de la fenêtre.',
      tokens: [
        { index: 0, text: 'Elle', gloss: 'she' },
        { index: 1, text: 'ouvre', gloss: 'opens' },
        { index: 2, text: 'un', gloss: 'a' },
        { index: 3, text: 'livre', gloss: 'book' },
        { index: 4, text: 'près', gloss: 'beside / near' },
        { index: 5, text: 'de', gloss: 'of' },
        { index: 6, text: 'la', gloss: 'the' },
        { index: 7, text: 'fenêtre', trailingPunct: '.', gloss: 'window' },
      ],
    },
    {
      index: 3,
      paragraphIndex: 1,
      sourceText: 'Today begins slowly.',
      targetText: 'La journée commence lentement.',
      tokens: [
        { index: 0, text: 'La', gloss: 'the' },
        { index: 1, text: 'journée', gloss: 'day' },
        { index: 2, text: 'commence', gloss: 'begins' },
        { index: 3, text: 'lentement', trailingPunct: '.', gloss: 'slowly' },
      ],
    },
  ],
}
