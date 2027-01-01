import tailwindcss from '@tailwindcss/vite'
import { format, minutesToMilliseconds, secondsToMilliseconds } from 'date-fns'
import { secondsInHour, secondsInWeek, secondsInYear } from 'date-fns/constants'

import { version } from './package.json'
import { PAGE_COLORS } from './shared/data/page-colors'
import { ACCENT_KEY, EFFECTS_KEY } from './shared/utils/storage-keys'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // `UiButton` keeps its short name inside a subfolder. Nuxt takes the deepest folder first.
  components: [
    { path: '~/components/ui/art', prefix: 'Ui' },
    { path: '~/components/ui/controls', prefix: 'Ui' },
    '~/components',
  ],

  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxtjs/color-mode',
    '@nuxtjs/seo',
    '@pinia/nuxt',
    '@vite-pwa/nuxt',
    'nanime',
    '@nuxtjs/mdc',
    'nuxt-security',
  ],

  css: ['~/assets/css/main.css'],

  site: {
    /** The deployed build sets `NUXT_SITE_URL` instead. */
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
          innerHTML: `if(localStorage.getItem('${EFFECTS_KEY}')==='false')document.documentElement.classList.add('no-effects')`,
        },
        {
          innerHTML: `document.documentElement.dataset.accent=localStorage.getItem('${ACCENT_KEY}')||'red'`,
        },
      ],
    },
  },

  fonts: {
    families: [
      { name: 'Geom', provider: 'google', weights: ['400 900'], preload: true, global: true },
    ],
  },

  // After a deploy, Nuxt reloads the page on the next click. `SiteUpdateToast` asks first instead.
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
    // Nuxt caches these for a year, also a 404 for a file that is missing for a second during a deploy.
    '/_nuxt/**': { headers: { 'cache-control': 'no-cache' } },
    // These pages show nothing useful to someone who arrives from a search engine.
    '/onboarding': { robots: false },
    '/practice/level': { robots: false },
    '/practice/setup': { robots: false },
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

  aiReady: { enabled: false },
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
      globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3}'],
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
      // The launch screen has one color for both themes, and white is too bright at night.
      background_color: PAGE_COLORS.dark,
      theme_color: PAGE_COLORS.dark,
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
    prerender: {
      routes: [
        '/404.html',
        '/robots.txt',
        '/practice/custom',
        '/practice/read',
        '/practice/setup',
      ],
    },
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
})
