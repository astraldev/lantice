import { execFileSync } from 'node:child_process'

/** The part of the app that each file in `tests/behavior` covers. */
const COVERAGE = {
  'device-sync': ['app/components/sync/', 'app/utils/sync/', 'app/pages/(app)/settings.vue'],
  dictionary: [
    'app/components/dictionary/',
    'app/pages/(app)/dictionary.vue',
    'server/api/dictionary/',
  ],
  offline: [
    'app/components/course/',
    'app/components/practice/',
    'app/pages/(app)/practice/',
    'app/pages/(app)/settings.vue',
  ],
  onboarding: ['app/components/course/', 'app/components/profile/', 'app/pages/(onboarding)/'],
  practice: [
    'app/components/course/',
    'app/components/dictionary/',
    'app/components/practice/',
    'app/components/profile/',
    'app/components/share/',
    'app/pages/(app)/practice/',
    'server/api/reports',
  ],
  profile: [
    'app/components/dictionary/',
    'app/components/profile/',
    'app/components/share/',
    'app/pages/(app)/profile.vue',
  ],
  settings: [
    'app/components/profile/',
    'app/components/sync/',
    'app/pages/(app)/settings.vue',
  ],
  share: [
    'app/components/practice/',
    'app/components/share/',
    'app/pages/(app)/profile.vue',
    'app/utils/share-themes.ts',
    'public/share/',
  ],
  site: [
    'app/components/OgImage/',
    'app/pages/(legal)/',
    'app/pages/(marketing)/',
    'content/',
    'server/api/legal/',
  ],
}

/** Files that cannot change how the app behaves. New packages also change the lockfile. */
const IGNORED = [
  '.claude/',
  '.github/',
  'AGENTS.md',
  'CHANGELOG.md',
  'README.md',
  'lefthook.yml',
  'package.json',
  'scripts/',
  'tests/integration/',
  'tests/unit/',
  'unlighthouse.config.ts',
]

function changedSince(commit: string) {
  const args = ['diff', '--name-only', '--no-renames', commit, 'HEAD']
  return execFileSync('git', args, { encoding: 'utf8' })
    .split('\n')
    .filter((file) => file && !IGNORED.some((path) => file.startsWith(path)))
}

function testsFor(file: string) {
  return Object.entries(COVERAGE)
    .filter(([test, paths]) =>
      [`tests/behavior/${test}.test.ts`, ...paths].some((path) => file.startsWith(path)),
    )
    .map(([test]) => test)
}

// Prints the behavior tests to run for the changes since a commit. It prints nothing, which makes
// Playwright run them all, when a changed file is not in the list above.
const [commit] = process.argv.slice(2)
const affected = commit ? changedSince(commit).map(testsFor) : [[]]

if (affected.every((tests) => tests.length > 0)) {
  // `site` opens every page, so it always runs.
  const tests = new Set(['site', ...affected.flat()])
  process.stdout.write([...tests].map((test) => `tests/behavior/${test}.test.ts`).join(' '))
}
