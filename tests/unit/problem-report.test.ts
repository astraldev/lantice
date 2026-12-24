import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { formatReportLine } from '~~/server/utils/problem-report'
import { ProblemReport } from '~~/shared/data/problem-report'

const report = {
  kind: 'answer-should-count',
  note: 'I typed colour.',
  storyId: 'no-gasp-0072-the-honeyguide-s-revenge',
  direction: 'from-english',
  sentence: 3,
  word: 2,
  expected: 'farge',
  typed: 'farg',
  version: '1.2.0 (d6873e4)',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)',
  errors: ['TypeError: Map.groupBy is not a function at entry.js:1:200'],
}

describe('problem report', () => {
  it('accepts what the typing screen sends', () => {
    expect(v.parse(ProblemReport, report)).toEqual(report)
  })

  it('drops anything else, so nothing more about a person reaches the log', () => {
    expect(v.parse(ProblemReport, { ...report, deviceId: 'abc' })).toEqual(report)
  })

  it('refuses an unknown kind and a note past its length', () => {
    expect(v.safeParse(ProblemReport, { ...report, kind: 'spam' }).success).toBe(false)
    expect(v.safeParse(ProblemReport, { ...report, note: 'a'.repeat(501) }).success).toBe(
      false,
    )
  })

  it('writes one line that a log search can find', () => {
    const line = formatReportLine(v.parse(ProblemReport, report))
    expect(line).not.toContain('\n')
    expect(JSON.parse(line)).toEqual({ event: 'problem-report', ...report })
  })
})
