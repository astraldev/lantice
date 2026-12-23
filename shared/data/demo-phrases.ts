import type { LanguageCode } from '../types/corpus'

/** Short phrase to try on the home page. */
export interface DemoPhrase {
  /** English phrase. */
  sourceText: string
  /** The phrase in every supported language. Words are separated by spaces. */
  translations: Record<LanguageCode, string>
}

/** Phrases in the order they are shown. */
export const DEMO_PHRASES: [DemoPhrase, ...DemoPhrase[]] = [
  {
    sourceText: 'Thank you very much',
    translations: {
      fr: 'Merci beaucoup',
      ja: 'ありがとう ございます',
      no: 'Tusen takk',
      es: 'Muchas gracias',
      de: 'Vielen Dank',
      ar: 'شكرا جزيلا',
    },
  },
  {
    sourceText: 'Good night',
    translations: {
      fr: 'Bonne nuit',
      ja: 'おやすみ なさい',
      no: 'God natt',
      es: 'Buenas noches',
      de: 'Gute Nacht',
      ar: 'تصبح على خير',
    },
  },
  {
    sourceText: 'Hello',
    translations: {
      fr: 'Bonjour',
      ja: 'こんにちは',
      no: 'Hei',
      es: 'Hola',
      de: 'Hallo',
      ar: 'مرحبا',
    },
  },
  {
    sourceText: 'See you soon',
    translations: {
      fr: 'À bientôt',
      ja: 'またね',
      no: 'Vi ses snart',
      es: 'Hasta pronto',
      de: 'Bis bald',
      ar: 'أراك قريبا',
    },
  },
  {
    sourceText: 'Happy birthday',
    translations: {
      fr: 'Joyeux anniversaire',
      ja: 'お誕生日 おめでとう',
      no: 'Gratulerer med dagen',
      es: 'Feliz cumpleaños',
      de: 'Alles Gute zum Geburtstag',
      ar: 'عيد ميلاد سعيد',
    },
  },
]
