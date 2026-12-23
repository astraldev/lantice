import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/fonts',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxtjs/color-mode',
    '@nuxtjs/seo',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    'nanime',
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
    },
  },

  fonts: {
    families: [{ name: 'Geom', provider: 'google' }],
  },

  icon: {
    mode: 'svg',
  },

  nanime: {
    reducedMotion: 'system',
    aliases: true,
  },

  vite: {
    plugins: [tailwindcss()],
  },

  nitro: {
    experimental: {
      websocket: true,
    },
  },

  typescript: {
    strict: true,
  },
})
