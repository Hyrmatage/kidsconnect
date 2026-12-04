const backendUrl = process.env.NUXT_BACKEND_URL || 'http://localhost:4000'
const isStaticBuild = process.env.NUXT_STATIC_BUILD === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: false,
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  ...(isStaticBuild
    ? {}
    : {
        routeRules: {
          '/api/**': { proxy: `${backendUrl}/api/**` }
        }
      }),
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      title: 'KidsConnect — Интегратор детских кружков',
      htmlAttrs: { lang: 'ru' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Сервис для помощи родителям в поиске и онлайн-записи детей в кружки и секции' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap' }
      ]
    }
  },
  runtimeConfig: {
    public: {
      yandexMapsApiKey: process.env.NUXT_PUBLIC_YANDEX_MAPS_API_KEY || ''
    }
  }
})