import * as v from 'valibot'

const MAX_FRAME_CHARS = 65_536
const MAX_TOPICS_PER_PEER = 16
const CLOSE_POLICY_VIOLATION = 1008

const Topic = v.pipe(v.string(), v.regex(/^[\w-]{1,256}$/))
const Message = v.pipe(
  v.string(),
  v.maxLength(MAX_FRAME_CHARS),
  v.parseJson(),
  v.variant('type', [
    v.object({ type: v.literal('subscribe'), topic: Topic }),
    v.object({ type: v.literal('unsubscribe'), topic: Topic }),
    v.object({ type: v.literal('publish'), topic: Topic, payload: v.unknown() }),
  ]),
)

/**
 * Introduces two devices to each other for `~/utils/sync/trystero-link`. It passes on encrypted
 * connection details and stores nothing. Progress itself never comes through here.
 */
export default defineWebSocketHandler({
  message(peer, frame) {
    const result = v.safeParse(Message, frame.text())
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
    if (peer.topics.size >= MAX_TOPICS_PER_PEER) {
      peer.close(CLOSE_POLICY_VIOLATION, 'too many topics')
      return
    }
    peer.subscribe(message.topic)
  },
})
