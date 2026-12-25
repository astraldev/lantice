import * as v from 'valibot'

import { PROBLEM_REPORT_LIMITS, ProblemReport } from '#shared/data/problem-report'

/** Write a report about a sentence to the log. Nothing else is stored. */
export default defineEventHandler(async (event) => {
  // Checks the length before parsing the body.
  const body = (await readRawBody(event)) ?? ''
  if (body.length > PROBLEM_REPORT_LIMITS.bodyBytes) {
    throw createError({ statusCode: 413, statusMessage: 'Report too long' })
  }
  const result = v.safeParse(v.pipe(v.string(), v.parseJson(), ProblemReport), body)
  if (!result.success) {
    throw createError({ statusCode: 400, statusMessage: 'Report not valid' })
  }
  // One line, found in the log by searching for `problem-report`.
  console.info(JSON.stringify({ event: 'problem-report', ...result.output }))
  setResponseStatus(event, 204)
  return null
})
