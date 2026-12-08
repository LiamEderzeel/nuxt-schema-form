// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: ['@ederzeel/nuxt-schema-form', '@nuxt/ui', '@nuxt/eslint', '@nuxtjs/i18n'],

  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'nl', language: 'nl-NL', name: 'Nederlands', file: 'nl.json' }
    ]
  },

  css: ['~/assets/css/main.css'],

  vite: {
    optimizeDeps: {
      include: ['@internationalized/date', 'reka-ui'],
    }
  },

  components: {
    global: true,
    dirs: ['@/components']
  },

  compatibilityDate: '2025-10-02'
})
