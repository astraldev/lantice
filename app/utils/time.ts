import { intervalToDuration } from 'date-fns'
import {
  millisecondsInMinute,
  millisecondsInSecond,
  minutesInHour,
  secondsInMinute,
} from 'date-fns/constants'

interface TimePart {
  value: number
  /** Unit written after the value. */
  suffix: string
}

/** Format an elapsed millisecond duration as `m:ss`. */
export function formatElapsedDuration(durationMs: number): string {
  const safeDurationMs = Math.max(0, Math.floor(durationMs))
  const duration = intervalToDuration({ start: 0, end: safeDurationMs })
  const totalMinutes = (duration.hours ?? 0) * minutesInHour + (duration.minutes ?? 0)
  const seconds = String(duration.seconds ?? 0).padStart(2, '0')
  return `${totalMinutes}:${seconds}`
}

/** Split total practice time into the hours and minutes to show. Hours are left out below one. */
export function splitPracticeTime(durationMs: number): TimePart[] {
  const totalMinutes = Math.round(durationMs / millisecondsInMinute)
  const hours = Math.floor(totalMinutes / minutesInHour)
  const minutes = { value: totalMinutes % minutesInHour, suffix: ' min' }
  return hours > 0 ? [{ value: hours, suffix: ' h' }, minutes] : [minutes]
}

/** Split the time of one story into minutes and seconds to show. */
export function splitStoryTime(durationMs: number): TimePart[] {
  const totalSeconds = Math.floor(durationMs / millisecondsInSecond)
  return [
    { value: Math.floor(totalSeconds / secondsInMinute), suffix: ' min' },
    { value: totalSeconds % secondsInMinute, suffix: ' s' },
  ]
}
