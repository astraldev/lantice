import { PROBLEM_REPORT_LIMITS } from '~~/shared/data/problem-report'

import { RecentErrors } from '~/utils/recent-errors'

/** Keep the last errors of the page, for problem reports. */
export default defineNuxtPlugin((nuxtApp) => {
  const errors = new RecentErrors({
    count: PROBLEM_REPORT_LIMITS.errors,
    chars: PROBLEM_REPORT_LIMITS.errorChars,
  })
  window.addEventListener('error', (event) => errors.add(event.error ?? event.message))
  window.addEventListener('unhandledrejection', (event) => errors.add(event.reason))
  nuxtApp.hook('vue:error', (error) => errors.add(error))
  return { provide: { recentErrors: errors } }
})
