import type { ProblemReport } from '~~/shared/data/problem-report'

/** One line of the log for a report, found by searching for `problem-report`. */
export function formatReportLine(report: ProblemReport): string {
  return JSON.stringify({ event: 'problem-report', ...report })
}
