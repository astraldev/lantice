import * as v from 'valibot'

const text = (maxChars: number) => v.pipe(v.string(), v.maxLength(maxChars))
/** Position of a sentence or a word. No story is this long. */
const position = v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(10_000))

/** Limits of a report, to keep the log and the work on the server small. */
export const PROBLEM_REPORT_LIMITS = {
  /** Maximum length of the note. */
  noteChars: 500,
  /** Maximum number of page errors in a report. */
  errors: 5,
  /** Maximum length of an error message. */
  errorChars: 300,
  /** Maximum size of the request body. */
  bodyBytes: 6144,
}

/**
 * A report about one sentence of a story. It contains nothing about the person who sent it.
 */
export const ProblemReport = v.object({
  /** What the person says is wrong. */
  kind: v.picklist(['answer-should-count', 'translation-wrong', 'other']),
  note: text(PROBLEM_REPORT_LIMITS.noteChars),
  storyId: v.pipe(text(120), v.minLength(1)),
  direction: v.picklist(['from-english', 'to-english']),
  sentence: position,
  word: position,
  /** The expected word. */
  expected: text(200),
  /** The letters typed so far. */
  typed: text(200),
  /** App version and commit. */
  version: text(60),
  /** Browser and system, to tell a browser bug from a wrong translation. */
  userAgent: text(400),
  /** The last errors of the page, newest first. */
  errors: v.pipe(
    v.array(text(PROBLEM_REPORT_LIMITS.errorChars)),
    v.maxLength(PROBLEM_REPORT_LIMITS.errors),
  ),
})

export type ProblemReport = v.InferOutput<typeof ProblemReport>
export type ProblemKind = ProblemReport['kind']
