import { computed } from 'vue'

interface DictionaryLookup {
  /** Word as written in the story. */
  word: string
  /** ISO 639-1 language code. */
  language: string
  /** English word that was tapped to open this one, shown above its meanings. */
  reference?: string
}

/** Shared state for the word panel that any screen can open. */
export function useDictionary() {
  const lookup = useState<DictionaryLookup | null>('dictionary-lookup', () => null)
  const isOpen = computed(() => lookup.value !== null)

  function open(next: DictionaryLookup) {
    lookup.value = next
  }

  function close() {
    lookup.value = null
  }

  return { lookup, isOpen, open, close }
}
