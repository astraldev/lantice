import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'

import { afterAll, beforeAll, expect, inject, onTestFinished, test } from 'vitest'
import { unstable_startWorker } from 'wrangler'

import { CpuProfiler } from '#tests/support/cpu-profiler.ts'
import { formatDictionaryPage } from '#tests/support/dictionary-page.ts'

const BUILD_CONFIG = '.output/server/wrangler.json'

const limitMs = inject('cpuLimitMs')
const firstLimitMs = inject('cpuFirstLimitMs')
const requestCount = inject('cpuRequests')

const dictionary = createServer((message, response) => {
  const word = decodeURIComponent(message.url?.split('/').at(-1) ?? '')
  response.setHeader('content-type', 'application/json')
  response.end(formatDictionaryPage(word))
})

let dictionaryUrl = ''

beforeAll(async () => {
  if (!existsSync(BUILD_CONFIG)) {
    throw new Error('There is no build to measure. Run `pnpm build` first.')
  }

  dictionary.listen(0, '127.0.0.1')
  await once(dictionary, 'listening')
  const address = dictionary.address()
  if (typeof address !== 'object' || !address) {
    throw new Error('The dictionary did not start')
  }
  dictionaryUrl = `http://127.0.0.1:${address.port}`
})

afterAll(() => {
  dictionary.closeAllConnections()
  dictionary.close()
})

/** Start the build in `.output` on Cloudflare's own runtime. */
async function startWorker() {
  const worker = await unstable_startWorker({
    config: BUILD_CONFIG,
    bindings: {
      NUXT_DICTIONARY_API_URL: { type: 'plain_text', value: dictionaryUrl },
    },
    dev: { logLevel: 'error', server: { port: 0 }, inspector: { port: 0 } },
  })
  onTestFinished(() => worker.dispose())
  return worker
}

async function request(url: URL, status: number) {
  const response = await fetch(url)
  await response.arrayBuffer()
  expect(response.status).toBe(status)
}

async function connectDevice(url: URL) {
  const socket = new WebSocket(url)
  await once(socket, 'open')
  socket.close()
}

// Each address is different, so no answer comes from a cache.
test.for([
  {
    name: 'a word with a base form',
    send: (url: URL, index: number) =>
      request(new URL(`/api/dictionary/fr?word=form${'e'.repeat(index)}`, url), 200),
  },
  {
    name: 'an invalid word',
    send: (url: URL) => request(new URL('/api/dictionary/fr?word=..', url), 400),
  },
  {
    name: 'an unknown address',
    send: (url: URL, index: number) => request(new URL(`/unknown/${index}`, url), 404),
  },
  {
    name: 'a device that connects to sync',
    send: (url: URL) => connectDevice(new URL('/_ws', url)),
  },
])(`$name takes less than ${limitMs} ms of CPU time`, async ({ send }, { annotate }) => {
  const worker = await startWorker()
  const url = await worker.url
  const inspectorUrl = await worker.inspectorUrl
  if (!inspectorUrl) {
    throw new Error('The Worker has no inspector')
  }
  const profiler = await CpuProfiler.connect(inspectorUrl)
  onTestFinished(() => profiler.close())

  const firstMs = await profiler.measureMs(() => send(url, 0))
  const totalMs = await profiler.measureMs(async () => {
    for (let index = 1; index <= requestCount; index += 1) {
      await send(url, index)
    }
  })
  const averageMs = totalMs / requestCount

  await annotate(`first ${firstMs.toFixed(1)} ms, then ${averageMs.toFixed(1)} ms`)
  expect(firstMs).toBeLessThan(firstLimitMs)
  expect(averageMs).toBeLessThan(limitMs)
})
