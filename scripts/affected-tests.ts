import { execFileSync } from 'node:child_process'

/** Tests in `tests/behavior` to run when a path changes. `site` opens every page, so it always runs. */
const TESTS_BY_PATH: Record<string, string[]> = {
  'app/app.config.ts': ['offline', 'practice'],
  'app/assets/css/': ['onboarding', 'practice'],

  'app/components/OgImage/': ['site'],
  'app/components/course/': ['offline', 'onboarding', 'practice'],
  'app/components/dictionary/': ['dictionary', 'practice', 'profile'],
  'app/components/practice/': ['offline', 'practice', 'share'],
  'app/components/profile/': ['onboarding', 'practice', 'profile', 'settings'],
  'app/components/share/': ['practice', 'profile', 'share'],
  'app/components/sync/': ['device-sync', 'settings'],
  'app/components/ui/ChoiceCard.vue': ['onboarding', 'practice'],
  'app/components/ui/Dither.vue': ['onboarding', 'settings'],
  'app/components/ui/KeyHint.vue': ['practice'],

  'app/composables/useConfetti.ts': ['practice', 'settings'],
  'app/composables/useContinuePractice.ts': ['profile', 'share', 'site'],
  'app/composables/useCorpus.ts': ['dictionary', 'offline', 'onboarding', 'practice'],
  'app/composables/useNewWords.ts': ['practice'],
  'app/composables/usePracticeRun.ts': ['offline', 'practice'],
  'app/composables/usePracticeWords.ts': ['practice'],
  'app/composables/useSessionTimer.ts': ['practice'],
  'app/composables/useTileMotion.ts': ['practice'],
  'app/composables/useTranslationSession.ts': ['offline', 'practice'],
  'app/composables/useTypingInput.ts': ['practice'],
  'app/composables/useTypingRoom.ts': ['practice'],
  'app/composables/useWordWindow.ts': ['practice'],

  'app/pages/(app)/dictionary.vue': ['dictionary'],
  'app/pages/(app)/practice/': ['offline', 'practice'],
  'app/pages/(app)/profile.vue': ['profile', 'share'],
  'app/pages/(app)/settings.vue': ['device-sync', 'offline', 'settings'],
  'app/pages/(legal)/': ['site'],
  'app/pages/(marketing)/': ['site'],
  'app/pages/(onboarding)/': ['onboarding'],
  'app/plugins/page-transition.client.ts': ['site'],

  'app/utils/page-motion.ts': ['onboarding'],
  'app/utils/practice/answer-route.ts': ['practice'],
  'app/utils/practice/metrics.ts': ['practice', 'profile'],
  'app/utils/practice/skipped-word-finder.ts': ['practice'],
  'app/utils/practice/story-parts.ts': ['practice'],
  'app/utils/practice/word-window.ts': ['practice'],
  'app/utils/share-themes.ts': ['share'],
  'app/utils/sync/': ['device-sync'],

  'content/': ['site'],
  'public/corpus/': ['dictionary', 'offline', 'onboarding', 'practice'],
  'public/share/': ['share'],
  'server/api/dictionary/': ['dictionary'],
  'server/api/legal/': ['site'],
  'server/api/reports': ['practice'],
}

/** Files that cannot change how the app behaves. New packages also change the lockfile. */
const IGNORED_PATHS = [
  '.claude/',
  '.github/',
  '.gitignore',
  'AGENTS.md',
  'CHANGELOG.md',
  'README.md',
  'lefthook.yml',
  'package.json',
  'scripts/',
  'todo.md',
  'tests/integration/',
  'tests/unit/',
  'unlighthouse.config.ts',
]

function listChangedFiles(since: string): string[] {
  const args = ['diff', '--name-only', '--no-renames', since, 'HEAD']
  return execFileSync('git', args, { encoding: 'utf8' })
    .split('\n')
    .filter((file) => file && !IGNORED_PATHS.some((path) => file.startsWith(path)))
}

/** Names of the tests that cover a file. Empty when nothing is known about it. */
function findTests(file: string): string[] {
  const [, changedTest] = /^tests\/behavior\/(.+)\.test\.ts$/.exec(file) ?? []
  if (changedTest) {
    return [changedTest]
  }
  return Object.entries(TESTS_BY_PATH)
    .filter(([path]) => file.startsWith(path))
    .flatMap(([, tests]) => tests)
}

// Prints the behavior tests to run for the changes since a commit. Playwright runs them all when
// this prints nothing, which it does without a commit or when it knows nothing about a changed file.
const [since] = process.argv.slice(2)
const testsByFile = since ? listChangedFiles(since).map(findTests) : []
const isKnown = Boolean(since) && testsByFile.every((tests) => tests.length > 0)

if (isKnown) {
  const names = new Set(['site', ...testsByFile.flat()])
  process.stdout.write([...names].map((name) => `tests/behavior/${name}.test.ts`).join(' '))
}
