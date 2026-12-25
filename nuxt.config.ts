import tailwindcss from '@tailwindcss/vite'
import { format, minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'
import { secondsInHour, secondsInWeek, secondsInYear } from 'date-fns/constants'

import { version } from './package.json'
import { PAGE_COLORS } from './shared/data/page-colors'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/color-mode',
    '@nuxtjs/seo',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
    '@vueuse/nuxt',
    'nanime',
    '@nuxtjs/mdc',
    'nuxt-security',
  ],

  css: ['~/assets/css/main.css'],

  site: {
    /** `NUXT_SITE_URL` replaces it in a deployed build. */
    url: 'http://localhost:3000',
    name: 'Lantice',
    description: 'Practice a language by translating short stories, one word at a time.',
    defaultLocale: 'en',
  },

  app: {
    head: {
      viewport: 'width=device-width, initial-scale=1, interactive-widget=resizes-content',
      meta: [{ name: 'color-scheme', content: 'light dark' }],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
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
    families: [
      { name: 'Geom', provider: 'google', weights: ['400 900'], preload: true, global: true },
    ],
  },

  // Nuxt would reload the page on the next click after a deploy. `SiteUpdateToast` asks instead.
  experimental: { checkOutdatedBuildInterval: false },

  runtimeConfig: {
    dictionary: {
      apiUrl: 'https://freedictionaryapi.com/api/v1',
      timeoutMs: secondsToMilliseconds(5),
      maxDefinitions: 4,
      cachePages: 1000,
      cacheSeconds: secondsInWeek,
    },
    relay: {
      maxFrameChars: 65_536,
      maxTopicsPerPeer: 16,
    },
    public: {
      /** WebSocket relay for device sync. */
      relayUrl: '',
      version,
      builtOn: format(new Date(), 'd MMM yyyy'),
      /** GitHub sets it with `NUXT_PUBLIC_COMMIT` */
      commit: '',
    },
  },

  routeRules: {
    '/**': { prerender: true },
    // Nuxt's one-year rule also covers a file that is missing for a second during a deploy.
    '/_nuxt/**': { headers: { 'cache-control': 'no-cache' } },
    // Empty for anyone who arrives from a search.
    '/onboarding': { robots: false },
    '/profile': { robots: false },
    '/settings': { robots: false },
    '/api/reports': {
      security: {
        allowedMethodsRestricter: { methods: ['POST'] },
        rateLimiter: {
          tokensPerInterval: 5,
          interval: minutesToMilliseconds(1),
          ipHeader: 'cf-connecting-ip',
        },
      },
    },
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
  ogImage: { zeroRuntime: true, defaults: { height: 630 } },
  sitemap: { zeroRuntime: true },
  skewProtection: { enabled: false },

  mdc: {
    highlight: false,
    headings: { anchorLinks: false },
  },

  icon: {
    mode: 'svg',
    cssLayer: 'base',
    customCollections: [{ prefix: 'brand', dir: './app/assets/icons' }],
    clientBundle: { scan: { globInclude: ['app/**/*.vue', 'app/utils/share-themes.ts'] } },
  },

  pwa: {
    strategies: 'buildSW',
    client: { installPrompt: true, periodicSyncForUpdates: secondsInHour },
    buildSW: {
      swSrc: '~/service-worker.ts',
      globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      globIgnores: ['404.html', '_og/**', 'icons/**'],
    },
    manifest: {
      id: '/',
      name: 'Lantice',
      short_name: 'Lantice',
      description: 'Practice a language by translating short stories, one word at a time.',
      lang: 'en',
      start_url: '/practice',
      display: 'standalone',
      // Chrome colors an installed app's bars from here, once, at install. The launch screen
      // stays dark in both themes, because white glares in the dark.
      background_color: PAGE_COLORS.dark,
      theme_color: PAGE_COLORS.light,
      color_scheme_dark: { theme_color: PAGE_COLORS.dark },
      categories: ['education'],
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/icons/icon-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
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
    experimental: {
      websocket: true,
    },
  },

  typescript: {
    strict: true,
    nodeTsConfig: {
      compilerOptions: { types: ['node'] },
      include: ['../scripts/**/*', '../*.config.ts'],
    },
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
