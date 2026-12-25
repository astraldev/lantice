import { once } from 'node:events'

import * as v from 'valibot'

const CONNECT_TIMEOUT_MS = 10_000
const SAMPLE_INTERVAL_US = 100
/**
 * Samples come up to twice as late as asked. A longer gap means that the Worker was waiting.
 */
const MAX_STEP_US = 2 * SAMPLE_INTERVAL_US

/** Time that the profiler spends waiting rather than running the Worker. */
const WAITING = new Set(['(idle)', '(program)'])

const Reply = v.object({ id: v.optional(v.number()), result: v.optional(v.unknown()) })
const Profile = v.object({
  profile: v.object({
    nodes: v.array(
      v.object({ id: v.number(), callFrame: v.object({ functionName: v.string() }) }),
    ),
    samples: v.array(v.number()),
    timeDeltas: v.array(v.number()),
  }),
})

/** Reads how long the Worker runs, through the same profiler that Chrome DevTools uses. */
export class CpuProfiler {
  private readonly socket: WebSocket
  private lastId = 0

  private constructor(socket: WebSocket) {
    this.socket = socket
  }

  static async connect(url: URL): Promise<CpuProfiler> {
    // Wrangler refuses a connection that does not say where it comes from.
    const socket = new WebSocket(url, {
      headers: { origin: 'http://localhost' },
    })
    await once(socket, 'open', { signal: AbortSignal.timeout(CONNECT_TIMEOUT_MS) })
    const profiler = new CpuProfiler(socket)
    await profiler.call('Profiler.enable')
    await profiler.call('Profiler.setSamplingInterval', { interval: SAMPLE_INTERVAL_US })
    return profiler
  }

  /** Run `work` and return the CPU time it took in the Worker. */
  async measureMs(work: () => Promise<void>): Promise<number> {
    await this.call('Profiler.start')
    await work()
    const { profile } = v.parse(Profile, await this.call('Profiler.stop'))
    const waitingIds = new Set(
      profile.nodes
        .filter((node) => WAITING.has(node.callFrame.functionName))
        .map((node) => node.id),
    )
    const runningUs = profile.samples.reduce((sum, id, index) => {
      const stepUs = Math.min(profile.timeDeltas[index] ?? 0, MAX_STEP_US)
      return waitingIds.has(id) ? sum : sum + stepUs
    }, 0)
    return runningUs / 1000
  }

  close() {
    this.socket.close()
  }

  private async call(method: string, params: Record<string, number> = {}): Promise<unknown> {
    this.lastId += 1
    const id = this.lastId
    return new Promise((resolve) => {
      const handleMessage = (event: MessageEvent) => {
        const reply = v.parse(Reply, JSON.parse(String(event.data)))
        if (reply.id === id) {
          this.socket.removeEventListener('message', handleMessage)
          resolve(reply.result)
        }
      }
      this.socket.addEventListener('message', handleMessage)
      this.socket.send(JSON.stringify({ id, method, params }))
    })
  }
}
