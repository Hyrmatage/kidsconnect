export default defineNitroConfig({
  srcDir: 'server',
  compatibilityDate: '2025-07-15',
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'dev-secret',
    yandexGeocoderApiKey: process.env.YANDEX_GEOCODER_API_KEY || '',
    public: {
      yandexMapsApiKey: process.env.NUXT_PUBLIC_YANDEX_MAPS_API_KEY || ''
    }
  }
})