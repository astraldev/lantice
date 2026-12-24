import * as v from 'valibot'

import type { StoryDirection } from '../types/corpus.ts'

/** What a person can say is wrong with a sentence. */
export const PROBLEM_KINDS = ['answer-should-count', 'translation-wrong', 'other'] as const

export type ProblemKind = (typeof PROBLEM_KINDS)[number]

/** Limits of a report, so the log stays small and the server spends little on one. */
export const PROBLEM_REPORT_LIMITS = {
  /** Longest note a person can write. */
  noteChars: 500,
  /** Errors the page hit that a report carries. */
  errors: 5,
  /** Longest error message a report carries. */
  errorChars: 300,
  /** Longest request body the server reads. */
  bodyBytes: 6144,
  /** Highest sentence or word position, past any story. */
  position: 10_000,
}

const DIRECTIONS: StoryDirection[] = ['from-english', 'to-english']
const text = (maxChars: number) => v.pipe(v.string(), v.maxLength(maxChars))
const position = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(0),
  v.maxValue(PROBLEM_REPORT_LIMITS.position),
)

/** A problem with one sentence of a story. It holds nothing about the person who sent it. */
export const ProblemReport = v.object({
  kind: v.picklist(PROBLEM_KINDS),
  note: text(PROBLEM_REPORT_LIMITS.noteChars),
  storyId: v.pipe(text(120), v.minLength(1)),
  direction: v.picklist(DIRECTIONS),
  sentence: position,
  word: position,
  /** The words the story expects at that place. */
  expected: text(200),
  /** What was typed of the word so far. */
  typed: text(200),
  /** App version and commit. */
  version: text(60),
  /** Browser and system, which tell a browser fault from a story fault. */
  userAgent: text(400),
  /** The last errors the page hit, newest first. */
  errors: v.pipe(
    v.array(text(PROBLEM_REPORT_LIMITS.errorChars)),
    v.maxLength(PROBLEM_REPORT_LIMITS.errors),
  ),
})

export type ProblemReport = v.InferOutput<typeof ProblemReport>
