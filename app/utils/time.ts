import { formatDistanceToNow, intervalToDuration } from 'date-fns'
import { minutesInHour } from 'date-fns/constants'

/** Format an elapsed millisecond duration as `m:ss`. */
export function formatElapsedDuration(durationMs: number): string {
  const safeDurationMs = Math.max(0, Math.floor(durationMs))
  const duration = intervalToDuration({ start: 0, end: safeDurationMs })
  const totalMinutes = (duration.hours ?? 0) * minutesInHour + (duration.minutes ?? 0)
  const seconds = String(duration.seconds ?? 0).padStart(2, '0')
  return `${totalMinutes}:${seconds}`
}

/** Format a Unix millisecond timestamp as a relative phrase such as `2 minutes ago`. */
export function formatRelativeTime(timestampMs: number): string {
  return formatDistanceToNow(timestampMs, { addSuffix: true })
}
