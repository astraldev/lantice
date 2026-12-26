import { execFileSync } from 'node:child_process'

/**
 * Tests in `tests/behavior` to run when a path changes. `site` opens every page, so it always
 * runs.
 */
const TESTS_BY_PATH: Record<string, string[]> = {
  'app/app.config.ts': ['offline', 'practice'],
  'app/assets/css/': ['onboarding', 'practice'],

  'app/components/OgImage/': ['site'],
  'app/components/course/': ['offline', 'onboarding', 'practice'],
  'app/components/dictionary/': ['dictionary', 'practice', 'profile'],
  'app/components/practice/': ['offline', 'practice', 'share'],
  'app/components/profile/': [
    'offline',
    'onboarding',
    'practice',
    'profile',
    'settings',
    'share',
  ],
  'app/components/share/': ['practice', 'profile', 'share'],
  'app/components/sync/': ['device-sync', 'settings'],
  'app/components/ui/controls/ChoiceCard.vue': ['onboarding', 'practice'],
  'app/components/ui/art/Dither.vue': ['onboarding', 'settings'],
  'app/components/ui/Expand.vue': ['onboarding', 'practice'],
  'app/components/ui/ProgressRing.vue': ['offline', 'practice'],
  'app/components/ui/KeyHint.vue': ['practice'],

  'app/composables/useBrowserData.ts': ['dictionary', 'offline', 'onboarding', 'practice'],
  'app/composables/page/useConfetti.ts': ['practice', 'settings'],
  'app/composables/page/useSoftScroll.ts': ['onboarding', 'practice'],
  'app/composables/corpus/useCorpusLevel.ts': ['offline', 'onboarding', 'practice'],
  'app/composables/corpus/useCorpusManifest.ts': ['offline', 'onboarding', 'site'],
  'app/composables/corpus/useStory.ts': ['offline', 'practice'],
  'app/composables/corpus/useWordBrowser.ts': ['dictionary'],

  'app/middleware/page-transition.global.ts': ['site'],

  'app/pages/(app)/dictionary.vue': ['dictionary'],
  'app/pages/(app)/practice/': ['offline', 'practice'],
  'app/pages/(app)/profile.vue': ['profile', 'share'],
  'app/pages/(app)/settings.vue': ['device-sync', 'offline', 'settings'],
  'app/pages/(legal)/': ['site'],
  'app/pages/(marketing)/': ['site'],
  'app/pages/(onboarding)/': ['offline', 'onboarding', 'practice'],

  'app/practice/core/': ['offline', 'practice'],
  'app/practice/custom-round.ts': ['practice'],
  'app/practice/extensions/': ['offline', 'practice', 'profile'],
  'app/practice/extensions/records/demo-progress.ts': ['settings', 'site'],
  'app/practice/stores/demo.ts': ['settings', 'site'],
  'app/practice/stores/session/': ['offline', 'practice'],
  'app/practice/stores/typing.ts': ['offline', 'practice', 'site'],
  'app/practice/typing/': ['offline', 'practice'],
  'app/practice/useContinuePractice.ts': ['profile', 'share', 'site'],
  'app/practice/useStartPath.ts': ['onboarding', 'practice'],
  'app/practice/useTypingStats.ts': ['practice', 'share'],

  'app/utils/page-motion.ts': ['onboarding', 'site'],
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
  const [, changedTest] = /^tests\/behavior\/(?:.+\/)?([^/]+)\.test\.ts$/.exec(file) ?? []
  if (changedTest) {
    return [changedTest]
  }
  return Object.entries(TESTS_BY_PATH)
    .filter(([path]) => file.startsWith(path))
    .flatMap(([, tests]) => tests)
}

// Prints the behavior tests to run for the changes since a commit. Playwright runs them all
// when this prints nothing, which it does without a commit or when it knows nothing about a
// changed file.
const [since] = process.argv.slice(2)
const testsByFile = since ? listChangedFiles(since).map(findTests) : []
const isKnown = Boolean(since) && testsByFile.every((tests) => tests.length > 0)

if (isKnown) {
  const names = new Set(['site', ...testsByFile.flat()])
  process.stdout.write([...names].map((name) => `/${name}.test.ts`).join(' '))
}
