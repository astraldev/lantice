import { intervalToDuration } from 'date-fns'
import { millisecondsInMinute, minutesInHour } from 'date-fns/constants'

/** Format an elapsed millisecond duration as `m:ss`. */
export function formatElapsedDuration(durationMs: number): string {
  const safeDurationMs = Math.max(0, Math.floor(durationMs))
  const duration = intervalToDuration({ start: 0, end: safeDurationMs })
  const totalMinutes = (duration.hours ?? 0) * minutesInHour + (duration.minutes ?? 0)
  const seconds = String(duration.seconds ?? 0).padStart(2, '0')
  return `${totalMinutes}:${seconds}`
}

/** Format total practice time for reading, such as `45 min` or `2 h 5 min`. */
export function formatPracticeTime(durationMs: number): string {
  const totalMinutes = Math.round(durationMs / millisecondsInMinute)
  const hours = Math.floor(totalMinutes / minutesInHour)
  const minutes = totalMinutes % minutesInHour
  return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`
}
