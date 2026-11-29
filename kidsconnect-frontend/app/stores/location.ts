import { defineStore } from 'pinia'

export interface CityOption {
  name: string
  count: number
}

export const useLocationStore = defineStore('location', {
  state: () => ({
    city: '' as string, // '' = Все города
    userLat: null as number | null,
    userLng: null as number | null,
    detectedAddress: '' as string,
    detecting: false,
    geoError: '' as string,
    cities: [] as CityOption[],
    initialized: false
  }),
  getters: {
    cityLabel: (state) => state.city || 'Все города',
    hasCoords: (state) => state.userLat !== null && state.userLng !== null
  },
  actions: {
    async fetchCities() {
      try {
        const data = await $fetch<{ cities: CityOption[] }>('/api/cities')
        this.cities = data.cities || []
      } catch {
        this.cities = []
      }
    },

    initFromStorage() {
      if (!import.meta.client || this.initialized) return
      this.initialized = true
      const savedCity = localStorage.getItem('kc_city')
      const savedLat = localStorage.getItem('kc_lat')
      const savedLng = localStorage.getItem('kc_lng')
      if (savedCity !== null) this.city = savedCity
      if (savedLat && savedLng) {
        const lat = Number(savedLat)
        const lng = Number(savedLng)
        if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
          this.userLat = lat
          this.userLng = lng
        }
      }
    },

    setCity(name: string) {
      this.city = name.trim()
      this.geoError = ''
      if (import.meta.client) {
        localStorage.setItem('kc_city', this.city)
      }
    },

    async detectLocation(): Promise<boolean> {
      if (!import.meta.client) return false
      this.geoError = ''

      if (!('geolocation' in navigator)) {
        this.geoError = 'Браузер не поддерживает определение геолокации'
        return false
      }

      this.detecting = true
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: 60000
          })
        })

        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        this.userLat = lat
        this.userLng = lng
        localStorage.setItem('kc_lat', String(lat))
        localStorage.setItem('kc_lng', String(lng))

        const rev = await $fetch<{ city: string; address: string }>('/api/geo/reverse', {
          query: { lat: String(lat), lng: String(lng) }
        })

        if (rev.city) {
          this.city = rev.city
          localStorage.setItem('kc_city', rev.city)
        }
        this.detectedAddress = rev.address || ''
        return true
      } catch (err: any) {
        if (err?.code === 1) {
          this.geoError = 'Доступ к геолокации запрещён в браузере. Выберите город вручную.'
        } else if (err?.code === 2) {
          this.geoError = 'Не удалось определить позицию. Попробуйте выбрать город из списка.'
        } else if (err?.code === 3) {
          this.geoError = 'Превышено время ожидания геолокации.'
        } else {
          this.geoError = err?.data?.statusMessage || 'Не удалось определить город'
        }
        return false
      } finally {
        this.detecting = false
      }
    }
  }
})