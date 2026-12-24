import * as v from 'valibot'
import { formatReportLine } from '~~/server/utils/problem-report'

import { PROBLEM_REPORT_LIMITS, ProblemReport } from '#shared/data/problem-report'

/** Write a problem that someone found in a sentence to the log, and keep nothing else. */
export default defineEventHandler(async (event) => {
  // Read as text first, so a long body is refused before it is parsed.
  const body = (await readRawBody(event)) ?? ''
  if (body.length > PROBLEM_REPORT_LIMITS.bodyBytes) {
    throw createError({ statusCode: 413, statusMessage: 'Report too long' })
  }
  const result = v.safeParse(ProblemReport, safeParseJson(body))
  if (!result.success) {
    throw createError({ statusCode: 400, statusMessage: 'Report not valid' })
  }
  console.info(formatReportLine(result.output))
  setResponseStatus(event, 204)
  return null
})

function safeParseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
