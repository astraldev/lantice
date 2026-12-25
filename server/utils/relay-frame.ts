import type { Peer } from 'crossws'
import * as v from 'valibot'

interface RelayFrameOptions {
  /** Device that sent the frame. */
  peer: Pick<Peer, 'topics' | 'subscribe' | 'unsubscribe' | 'publish' | 'close'>
  /** Frame as text. */
  text: string
  /** Maximum length of a frame. */
  maxFrameChars: number
  /** Maximum number of topics per device. */
  maxTopicsPerPeer: number
}

const CLOSE_POLICY_VIOLATION = 1008

const Topic = v.pipe(v.string(), v.regex(/^[\w-]{1,256}$/))
const Message = v.pipe(
  v.string(),
  v.parseJson(),
  v.variant('type', [
    v.object({ type: v.literal('subscribe'), topic: Topic }),
    v.object({ type: v.literal('unsubscribe'), topic: Topic }),
    v.object({ type: v.literal('publish'), topic: Topic, payload: v.unknown() }),
  ]),
)

/** Send a message to every device that follows its topic. */
export function relayFrame(options: RelayFrameOptions): void {
  const { peer, text, maxFrameChars, maxTopicsPerPeer } = options
  if (text.length > maxFrameChars) {
    peer.close(CLOSE_POLICY_VIOLATION, 'message too long')
    return
  }

  const result = v.safeParse(Message, text)
  if (!result.success) {
    peer.close(CLOSE_POLICY_VIOLATION, 'invalid message')
    return
  }

  const message = result.output
  if (message.type === 'unsubscribe') {
    peer.unsubscribe(message.topic)
    return
  }
  if (message.type === 'publish') {
    const { topic, payload } = message
    peer.publish(topic, JSON.stringify({ topic, payload }))
    return
  }
  if (peer.topics.size >= maxTopicsPerPeer && !peer.topics.has(message.topic)) {
    peer.close(CLOSE_POLICY_VIOLATION, 'too many topics')
    return
  }
  peer.subscribe(message.topic)
}
