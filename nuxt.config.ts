import tailwindcss from '@tailwindcss/vite'
import { minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'
import { secondsInWeek, secondsInYear } from 'date-fns/constants'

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
    'nuxt-security',
  ],

  css: ['~/assets/css/main.css'],

  site: {
    /** `NUXT_SITE_URL` replaces it in a deployed build. */
    url: 'http://localhost:3000',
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
      apiUrl: 'https://freedictionaryapi.com/api/v1',
      timeoutMs: secondsToMilliseconds(5),
      maxDefinitions: 4,
      cacheSeconds: secondsInWeek,
    },
    relay: {
      maxFrameChars: 65_536,
      maxTopicsPerPeer: 16,
    },
    public: {
      /** WebSocket relay for device sync. Empty uses this server, which needs a host with WebSockets. */
      relayUrl: '',
    },
  },

  routeRules: {
    '/**': { prerender: true },
    '/api/dictionary/**': {
      security: {
        rateLimiter: {
          tokensPerInterval: 60,
          interval: minutesToMilliseconds(1),
          ipHeader: 'cf-connecting-ip',
        },
      },
    },
  },

  security: {
    headers: {
      contentSecurityPolicy: {
        'default-src': ["'self'"],
        'connect-src': ["'self'"],
        'font-src': ["'self'"],
        'script-src': ["'self'", "'nonce-{{nonce}}'"],
        'style-src': ["'self'", "'unsafe-inline'"],
        'worker-src': ["'self'", 'blob:'],
      },
      strictTransportSecurity: { maxAge: secondsInYear, includeSubdomains: false },
    },
    allowedMethodsRestricter: { methods: ['GET', 'HEAD'] },
    rateLimiter: false,
    xssValidator: false,
    corsHandler: false,
    removeLoggers: false,
    ssg: { exportToPresets: false },
  },

  $development: {
    security: {
      headers: { contentSecurityPolicy: { 'upgrade-insecure-requests': false } },
    },
  },

  aiReady: { zeroRuntimeMarkdown: true },
  ogImage: { zeroRuntime: true },
  sitemap: { zeroRuntime: true },
  skewProtection: { enabled: false },

  mdc: {
    highlight: false,
    headings: { anchorLinks: false },
  },

  icon: {
    mode: 'svg',
    customCollections: [{ prefix: 'brand', dir: './app/assets/icons' }],
    clientBundle: { scan: true },
  },

  nanime: {
    reducedMotion: 'system',
    aliases: true,
  },

  vite: {
    plugins: [tailwindcss()],
  },

  nitro: {
    preset: 'cloudflare-durable',
    cloudflare: { deployConfig: true },
    prerender: { routes: ['/404.html', '/robots.txt'] },
    serverAssets: [{ baseName: 'legal', dir: '../content/legal' }],
    storage: { cache: { driver: 'lru-cache', max: 1000 } },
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
