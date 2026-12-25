import { PROBLEM_REPORT_LIMITS } from '#shared/data/problem-report'

/** Return the name and message of an error, and the first line of code in its stack. */
function describeError(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error)
  }
  const place = error.stack
    ?.split('\n')
    .find((line) => /:\d+:\d+/.test(line) && !line.includes(error.message))
    ?.trim()
  return [`${error.name}: ${error.message}`, place].filter(Boolean).join(' ')
}

/** Record the last errors of the page, newest first, for problem reports. */
export default defineNuxtPlugin((nuxtApp) => {
  const recentErrors: string[] = []

  function add(error: unknown) {
    recentErrors.unshift(describeError(error).slice(0, PROBLEM_REPORT_LIMITS.errorChars))
    recentErrors.length = Math.min(recentErrors.length, PROBLEM_REPORT_LIMITS.errors)
  }

  window.addEventListener('error', (event) => add(event.error ?? event.message))
  window.addEventListener('unhandledrejection', (event) => add(event.reason))
  nuxtApp.hook('vue:error', add)
  return { provide: { recentErrors } }
})
