import { execFileSync } from 'node:child_process'

/** Folders in `tests/behavior`, one for each area of the app. */
type TestFolder = 'dictionary' | 'practice' | 'profile' | 'stories'

/**
 * Test folders to run when a path changes. An empty list leaves only `site.test.ts`, which opens
 * every page and always runs. A path that is not here runs every test, so a missing line costs
 * time and never skips a test.
 */
const FOLDERS_BY_PATH: Record<string, TestFolder[]> = {
  'app/app.config.ts': ['practice', 'profile'],
  'app/assets/css/': ['practice', 'stories'],

  'app/components/OgImage/': [],
  'app/components/course/': ['practice', 'stories'],
  'app/components/dictionary/': ['dictionary', 'practice', 'profile'],
  'app/components/practice/': ['practice'],
  'app/components/profile/': ['practice', 'profile', 'stories'],
  'app/components/share/': ['practice', 'profile'],
  'app/components/site/header/': ['dictionary', 'practice', 'stories'],
  'app/components/sync/': ['profile'],
  'app/components/ui/Expand.vue': ['stories'],
  'app/components/ui/KeyHint.vue': ['practice'],
  'app/components/ui/ProgressRing.vue': ['practice'],
  'app/components/ui/art/Dither.vue': ['profile', 'stories'],
  'app/components/ui/controls/ChoiceCard.vue': ['practice', 'stories'],

  'app/composables/corpus/useCorpusCatalog.ts': ['practice', 'profile', 'stories'],
  'app/composables/corpus/useCorpusLevel.ts': ['practice', 'stories'],
  'app/composables/corpus/useOfflineStories.ts': ['practice', 'profile'],
  'app/composables/corpus/useStory.ts': ['practice', 'stories'],
  'app/composables/corpus/useWordBrowser.ts': ['dictionary'],
  'app/composables/corpus/useWordSearch.ts': ['dictionary', 'profile'],
  'app/composables/page/useConfetti.ts': ['practice', 'profile'],
  'app/composables/page/useLoadingScreen.ts': ['dictionary', 'practice', 'profile', 'stories'],
  'app/composables/page/useSoftScroll.ts': ['stories'],
  'app/composables/useBrowserData.ts': ['dictionary', 'practice', 'stories'],
  'app/composables/course/useLanguageChange.ts': ['stories'],
  'app/composables/course/useLanguageNotice.ts': ['practice', 'stories'],

  'app/middleware/page-transition.global.ts': [],

  'app/pages/(app)/dictionary.vue': ['dictionary'],
  'app/pages/(app)/practice/': ['practice', 'stories'],
  'app/pages/(app)/profile.vue': ['practice', 'profile'],
  'app/pages/(app)/settings.vue': ['practice', 'profile'],
  'app/pages/(legal)/': [],
  'app/pages/(marketing)/': ['stories'],
  'app/pages/(onboarding)/': ['stories'],

  'app/practice/core/': ['practice'],
  'app/practice/custom-round.ts': ['practice'],
  'app/practice/extensions/': ['practice', 'profile'],
  'app/practice/routes/': ['practice', 'profile', 'stories'],
  'app/practice/stores/demo.ts': ['profile'],
  'app/practice/stores/session/': ['practice'],
  'app/practice/stores/typing.ts': ['practice'],
  'app/practice/typing/': ['practice'],
  'app/practice/useTypingStats.ts': ['practice'],
  'app/practice/useWaitingWords.ts': ['practice'],
  'app/practice/word-round.ts': ['practice'],

  'app/service-worker': ['practice'],

  'app/stores/profile/waiting-words.ts': ['practice'],

  'app/utils/page-motion.ts': ['stories'],
  'app/utils/share-themes.ts': ['practice'],
  'app/utils/sync/': ['profile'],

  'content/': [],
  'public/corpus/': ['dictionary', 'practice', 'stories'],
  'public/share/': ['practice'],
  'server/api/dictionary/': ['dictionary'],
  'server/api/legal/': [],
  'server/api/reports': ['practice'],

  // Not part of the app. A new package also changes the lockfile, which runs every test.
  '.claude/': [],
  '.github/': [],
  '.gitignore': [],
  'AGENTS.md': [],
  'CHANGELOG.md': [],
  'README.md': [],
  'lefthook.yml': [],
  'package.json': [],
  'scripts/': [],
  'tests/integration/': [],
  'todo.md': [],
  'unlighthouse.config.ts': [],
}

function listChangedFiles(since: string): string[] {
  const args = ['diff', '--name-only', '--no-renames', since, 'HEAD']
  return execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)
}

/** Tests to run for a file, or `undefined` when nothing is known about it. */
function findTests(file: string): string[] | undefined {
  if (file.startsWith('tests/behavior/')) {
    return [file]
  }
  const matches = Object.entries(FOLDERS_BY_PATH).filter(([path]) => file.startsWith(path))
  return matches.length > 0
    ? matches.flatMap(([, folders]) => folders.map((folder) => `tests/behavior/${folder}/`))
    : undefined
}

// Prints the behavior tests to run for the changes since a commit. Playwright runs them all
// when this prints nothing, which it does without a commit or for a file it does not know.
const [since] = process.argv.slice(2)
const testsByFile = since ? listChangedFiles(since).map(findTests) : [undefined]

if (testsByFile.every((tests) => tests !== undefined)) {
  const tests = new Set(['tests/behavior/site.test.ts', ...testsByFile.flat()])
  process.stdout.write([...tests].join(' '))
}
