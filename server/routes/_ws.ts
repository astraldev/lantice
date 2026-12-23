import * as v from 'valibot'

import { SYNC_LIMITS, syncMessageSchema } from '#shared/utils/syncProtocol'
import type { SyncErrorCode, SyncMessage, SyncRole } from '#shared/utils/syncProtocol'

interface RelayPeer {
  id: string
  send: (data: string) => unknown
  close: () => void
}

interface Room {
  members: Partial<Record<SyncRole, RelayPeer>>
  forwardedBytes: number
  expiry: NodeJS.Timeout
}

const MAX_ROOMS = 1000
const FORWARDED_TYPES: readonly SyncMessage['type'][] = [
  'transfer:request',
  'transfer:decline',
  'transfer:start',
  'transfer:chunk',
  'transfer:ack',
]

const rooms = new Map<string, Room>()
const seats = new Map<string, { code: string; role: SyncRole }>()

function send(peer: RelayPeer, message: SyncMessage) {
  peer.send(JSON.stringify(message))
}

function reject(peer: RelayPeer, code: SyncErrorCode) {
  send(peer, { type: 'error', code })
  peer.close()
}

function closeRoom(code: string, reason: SyncErrorCode) {
  const room = rooms.get(code)
  if (!room) return
  for (const member of Object.values(room.members)) {
    seats.delete(member.id)
    reject(member, reason)
  }
  clearTimeout(room.expiry)
  rooms.delete(code)
}

function startExpiry(code: string) {
  return setTimeout(() => closeRoom(code, 'expired'), SYNC_LIMITS.idleTtlMs)
}

function parseMessage(text: string): SyncMessage | null {
  try {
    const result = v.safeParse(syncMessageSchema, JSON.parse(text))
    return result.success ? result.output : null
  } catch {
    return null
  }
}

function join(peer: RelayPeer, message: Extract<SyncMessage, { type: 'join' }>) {
  const { code, role } = message
  const existing = rooms.get(code)

  if (role === 'host') {
    if (existing || rooms.size >= MAX_ROOMS) return reject(peer, 'code_taken')
    rooms.set(code, {
      members: { host: peer },
      forwardedBytes: 0,
      expiry: startExpiry(code),
    })
    seats.set(peer.id, { code, role })
    return
  }

  const host = existing?.members.host
  if (!existing || !host) return reject(peer, 'room_not_found')
  if (existing.members.guest) return reject(peer, 'room_full')
  existing.members.guest = peer
  seats.set(peer.id, { code, role })
  send(host, { type: 'peer:connected' })
  send(peer, { type: 'peer:connected' })
}

function leave(peer: RelayPeer) {
  const seat = seats.get(peer.id)
  if (!seat) return
  seats.delete(peer.id)

  const room = rooms.get(seat.code)
  if (!room) return
  delete room.members[seat.role]
  for (const member of Object.values(room.members)) {
    send(member, { type: 'peer:left' })
  }
  if (seat.role === 'guest') return
  for (const member of Object.values(room.members)) seats.delete(member.id)
  clearTimeout(room.expiry)
  rooms.delete(seat.code)
}

export default defineWebSocketHandler({
  message(peer, frame) {
    const text = frame.text()
    const sizeBytes = Buffer.byteLength(text)
    if (sizeBytes > SYNC_LIMITS.frameSizeBytes) return reject(peer, 'too_large')

    const message = parseMessage(text)
    if (!message) return reject(peer, 'invalid_message')

    const seat = seats.get(peer.id)
    if (message.type === 'join') {
      if (seat) return reject(peer, 'invalid_message')
      return join(peer, message)
    }

    const room = seat && rooms.get(seat.code)
    if (!room || !FORWARDED_TYPES.includes(message.type)) {
      return reject(peer, 'invalid_message')
    }

    room.forwardedBytes += sizeBytes
    if (room.forwardedBytes > SYNC_LIMITS.transferSizeBytes) {
      return closeRoom(seat.code, 'too_large')
    }
    clearTimeout(room.expiry)
    room.expiry = startExpiry(seat.code)

    const receiver = seat.role === 'host' ? room.members.guest : room.members.host
    if (receiver) send(receiver, message)
  },
  close: leave,
  error: leave,
})
