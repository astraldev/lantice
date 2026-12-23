import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // nanime@0.4.2 caps its Nuxt module at <5.0.0, so app/plugins/nanime.ts loads nanime/vue.
  modules: ['@nuxt/fonts'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Practice Language',
      meta: [
        { name: 'color-scheme', content: 'light dark' },
        {
          name: 'description',
          content: 'Translate graded stories word by word with local-first progress.',
        },
      ],
    },
  },

  fonts: {
    families: [
      { name: 'Newsreader', provider: 'google' },
      { name: 'Plus Jakarta Sans', provider: 'google' },
    ],
  },

  vite: {
    plugins: [tailwindcss()],
  },

  nitro: {
    features: {
      websocket: true,
    },
  },

  typescript: {
    strict: true,
  },
})
