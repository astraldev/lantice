import tailwindcss from '@tailwindcss/vite'
import { secondsToMilliseconds } from 'date-fns'
import { secondsInWeek } from 'date-fns/constants'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/color-mode',
    '@nuxtjs/seo',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nanime',
    '@nuxtjs/mdc',
  ],

  css: ['~/assets/css/main.css'],

  site: {
    name: 'Practice Language',
    description: 'Translate graded stories word by word with local-first progress.',
    defaultLocale: 'en',
  },

  app: {
    head: {
      meta: [{ name: 'color-scheme', content: 'light dark' }],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      script: [
        {
          // Runs before the page is drawn, so nothing moves when effects are off.
          innerHTML:
            "if(localStorage.getItem('effects')==='false')document.documentElement.classList.add('no-effects')",
        },
      ],
    },
  },

  fonts: {
    families: [{ name: 'Geom', provider: 'google', weights: ['400 900'], preload: true }],
  },

  runtimeConfig: {
    dictionary: {
      /** Free Dictionary API, which serves Wiktionary as JSON. */
      apiUrl: 'https://freedictionaryapi.com/api/v1',
      timeoutMs: secondsToMilliseconds(8),
      /** Most meanings shown for each part of speech. */
      maxDefinitions: 4,
    },
    public: {
      /** WebSocket relay for device sync. Empty uses this server. */
      relayUrl: '',
    },
  },

  routeRules: {
    '/api/dictionary/**': { cache: { maxAge: secondsInWeek } },
  },

  mdc: {
    highlight: false,
    headings: { anchorLinks: false },
  },

  icon: {
    mode: 'svg',
    customCollections: [{ prefix: 'brand', dir: './design/logo' }],
  },

  nanime: {
    reducedMotion: 'system',
    aliases: true,
  },

  vite: {
    plugins: [tailwindcss()],
  },

  nitro: {
    serverAssets: [{ baseName: 'legal', dir: '../content/legal' }],
    experimental: {
      websocket: true,
    },
  },

  typescript: {
    strict: true,
  },

  hooks: {
    // nuxt-ai-ready adds a lazy catch-all middleware, which keeps WebSocket messages from
    // reaching `server/routes/_ws.ts`. Loading middleware up front avoids that.
    'nitro:init'(nitro) {
      for (const handler of nitro.options.handlers) {
        if (handler.middleware) {
          handler.lazy = false
        }
      }
    },
  },
})
