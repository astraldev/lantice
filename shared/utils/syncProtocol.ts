import * as v from 'valibot'

/** Limits shared by the relay and both devices. */
export const SYNC_LIMITS = {
  /** Room code length. */
  codeLength: 6,
  /** Largest encoded chunk in characters. */
  chunkSizeChars: 48_000,
  /** Largest accepted WebSocket frame in bytes. */
  frameSizeBytes: 65_536,
  /** Largest total transfer in bytes. */
  transferSizeBytes: 5_242_880,
  /** Time before an unused room closes. */
  idleTtlMs: 300_000,
} as const

const publicKey = v.pipe(v.string(), v.base64(), v.maxLength(100))
const count = v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(1000))

/** Every message that can travel between a device and the relay. */
export const syncMessageSchema = v.variant('type', [
  v.object({
    type: v.literal('join'),
    code: v.pipe(v.string(), v.regex(/^[A-HJ-NP-Z2-9]{6}$/)),
    role: v.picklist(['host', 'guest']),
  }),
  v.object({ type: v.literal('peer:connected') }),
  v.object({ type: v.literal('peer:left') }),
  v.object({ type: v.literal('transfer:request'), publicKey, hasSecret: v.boolean() }),
  v.object({ type: v.literal('transfer:decline') }),
  v.object({ type: v.literal('transfer:start'), publicKey, total: count }),
  v.object({
    type: v.literal('transfer:chunk'),
    seq: count,
    payload: v.pipe(v.string(), v.maxLength(SYNC_LIMITS.chunkSizeChars)),
  }),
  v.object({ type: v.literal('transfer:ack'), ok: v.boolean() }),
  v.object({
    type: v.literal('error'),
    code: v.picklist([
      'invalid_message',
      'code_taken',
      'room_not_found',
      'room_full',
      'too_large',
      'expired',
    ]),
  }),
])

export type SyncMessage = v.InferOutput<typeof syncMessageSchema>
export type SyncErrorCode = Extract<SyncMessage, { type: 'error' }>['code']
export type SyncRole = Extract<SyncMessage, { type: 'join' }>['role']
