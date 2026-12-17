<template>
  <div class="kc-container">
    <div class="map-toolbar kc-card">
      <div class="toolbar-left">
        <input
          v-model="q"
          type="search"
          class="kc-input map-search"
          placeholder="Поиск кружка, улицы, ФОКа..."
        />
        <select v-model="pricing" class="kc-select map-select">
          <option value="all">Все цены</option>
          <option value="free">Бесплатные</option>
          <option value="paid">Платные</option>
        </select>
        <select v-model="age" class="kc-select map-select">
          <option value="">Любой возраст</option>
          <option v-for="n in 14" :key="n" :value="String(n + 4)">{{ n + 4 }} лет</option>
        </select>
        <select v-model="categoryId" class="kc-select map-select">
          <option value="">Все направления</option>
          <option v-for="cat in flatCategories" :key="cat.id" :value="String(cat.id)">
            {{ cat.label }}
          </option>
        </select>
      </div>

      <div class="toolbar-right">
        <button
          type="button"
          class="kc-btn kc-btn-primary"
          :disabled="location.detecting"
          @click="locateMeOnMap"
        >
          {{ location.detecting ? 'Определяем...' : '<AppIcon name="target" :size="15" /> Моё местоположение' }}
        </button>
        <NuxtLink to="/" class="kc-btn kc-btn-secondary">Списком ☰</NuxtLink>
      </div>
    </div>

    <div v-if="location.geoError" class="kc-alert-error" style="margin-bottom: 12px">
      {{ location.geoError }}
    </div>

    <div class="map-layout">
      <!-- Левая колонка со списком -->
      <aside class="map-sidebar kc-card">
        <div class="sidebar-count">
          <span>Город: <strong>{{ location.cityLabel }}</strong> • Кружков: <strong>{{ markers.length }}</strong></span>
        </div>

        <div v-if="!markers.length" class="empty-list">
          <p>В выбранном городе по текущим фильтрам кружков не найдено.</p>
          <button v-if="location.city" type="button" class="kc-btn kc-btn-secondary" @click="location.setCity('')">
            Показать все города
          </button>
        </div>

        <div v-else class="mini-list">
          <button
            v-for="m in markers"
            :key="m.id"
            type="button"
            class="mini-card"
            :class="{ active: selected?.id === m.id }"
            @click="focusMarker(m)"
          >
            <div class="mini-top">
              <strong class="mini-title">{{ m.title }}</strong>
              <span class="kc-badge kc-badge-price">{{ formatPrice(m) }}</span>
            </div>
            <div class="mini-meta">
              {{ m.categoryName }} • {{ m.ageMin }}–{{ m.ageMax }} лет
              <span v-if="m.distanceKm !== null && m.distanceKm !== undefined" class="mini-dist">
                • 📏 {{ m.distanceKm }} км
              </span>
            </div>
            <div class="mini-meta"><AppIcon name="map-pin" :size="15" /> {{ m.venueName }} — {{ m.address }}</div>
            <div v-if="m.avgRating" class="mini-rating"><AppIcon name="star" :size="15" :filled="true" /> {{ m.avgRating }}</div>
          </button>
        </div>
      </aside>

      <!-- Правая область Яндекс.Карты -->
      <section class="map-canvas-wrap kc-card">
        <ClientOnly>
          <div ref="mapEl" class="ymap-box" />
          <div v-if="mapError" class="map-overlay-msg">{{ mapError }}</div>
          <template #fallback>
            <div class="map-loading">Загрузка Яндекс.Карт...</div>
          </template>
        </ClientOnly>

        <div v-if="selected" class="map-preview">
          <div class="preview-head">
            <div>
              <div class="preview-cat">{{ selected.categoryName }} • {{ selected.city }}</div>
              <h3 class="preview-title">{{ selected.title }}</h3>
            </div>
            <button type="button" class="preview-close" @click="selected = null">✕</button>
          </div>
          <div class="preview-meta">
            <AppIcon name="user" :size="15" /> {{ selected.ageMin }}–{{ selected.ageMax }} лет • <AppIcon name="map-pin" :size="15" /> {{ selected.venueName }}
            <span v-if="selected.distanceKm !== null && selected.distanceKm !== undefined">
              • 📏 {{ selected.distanceKm }} км от вас
            </span>
          </div>
          <div class="preview-meta">{{ selected.address }}</div>
          <div class="preview-foot">
            <div class="preview-badges">
              <span class="kc-badge kc-badge-price">{{ formatPrice(selected) }}</span>
              <span v-if="selected.firstFree" class="kc-badge kc-badge-outline">Первое бесплатно</span>
            </div>
            <div class="preview-links">
              <a
                :href="`https://yandex.ru/maps/?rtext=~${selected.lat},${selected.lng}`"
                target="_blank"
                rel="noopener"
                class="kc-btn kc-btn-secondary"
              >
                Маршрут ↗
              </a>
              <NuxtLink :to="`/clubs/${selected.id}`" class="kc-btn kc-btn-primary">
                Подробнее
              </NuxtLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const location = useLocationStore()

const q = ref('')
const pricing = ref('all')
const age = ref('')
const categoryId = ref('')
const selected = ref<any>(null)
const mapError = ref('')

const mapEl = ref<HTMLElement | null>(null)
let ymaps: any = null
let ymap: any = null
let clusterer: any = null
let userPlacemark: any = null

const queryParams = computed(() => {
  const p: Record<string, string> = {}
  if (location.city) p.city = location.city
  if (q.value.trim()) p.q = q.value.trim()
  if (pricing.value !== 'all') p.pricing = pricing.value
  if (age.value) p.age = age.value
  if (categoryId.value) p.categoryId = categoryId.value
  if (location.hasCoords) {
    p.lat = String(location.userLat)
    p.lng = String(location.userLng)
  }
  return p
})

const { data: catData } = await useFetch<{ categories: any[] }>('/api/categories/tree')
const { data: mapData } = await useFetch<{ markers: any[] }>('/api/clubs/map', {
  query: queryParams,
  watch: [queryParams]
})

const markers = computed(() => mapData.value?.markers || [])

const flatCategories = computed(() => {
  const res: Array<{ id: number; label: string }> = []
  for (const root of catData.value?.categories || []) {
    res.push({ id: root.id, label: root.name })
    for (const sub of root.children || []) {
      res.push({ id: sub.id, label: `— ${sub.name}` })
    }
  }
  return res
})

function formatPrice(m: any) {
  if (m.isFree) return 'Бесплатно'
  return `${m.priceAmount} ₽${m.priceUnit ? ` / ${m.priceUnit}` : ''}`
}

function renderUserMarker() {
  if (!ymaps || !ymap) return
  if (userPlacemark) {
    ymap.geoObjects.remove(userPlacemark)
    userPlacemark = null
  }
  if (!location.hasCoords) return

  const UserPinLayout = ymaps.templateLayoutFactory.createClass(
    '<div class="kc-user-pin" title="Вы здесь"></div>'
  )

  userPlacemark = new ymaps.Placemark(
    [location.userLat, location.userLng],
    { hintContent: 'Ваше местоположение' },
    {
      iconLayout: UserPinLayout,
      iconShape: { type: 'Circle', coordinates: [0, 0], radius: 12 }
    }
  )
  ymap.geoObjects.add(userPlacemark)
}

async function fitMapToCityOrMarkers(autoFit = true) {
  if (!ymap || !clusterer) return

  if (markers.value.length > 1 && autoFit) {
    const bounds = clusterer.getBounds()
    if (bounds) {
      ymap.setBounds(bounds, { checkZoomRange: true, zoomMargin: 45 })
    }
    return
  }

  if (markers.value.length === 1 && autoFit) {
    const m = markers.value[0]
    ymap.setCenter([m.lat, m.lng], 14, { duration: 300 })
    return
  }

  if (markers.value.length === 0 && location.city) {
    try {
      const geo = await $fetch<{ lat: number; lng: number }>('/api/geo/geocode', {
        query: { address: location.city }
      })
      if (geo.lat && geo.lng) {
        ymap.setCenter([geo.lat, geo.lng], 11, { duration: 300 })
      }
    } catch {
      // Оставляем текущий центр
    }
  }
}

function renderMarkers(autoFit = true) {
  if (!ymaps || !ymap || !clusterer) return
  clusterer.removeAll()

  const placemarks = markers.value.map((m) => {
    const isActive = selected.value?.id === m.id
    const PinLayout = ymaps.templateLayoutFactory.createClass(
      `<div class="kc-ymap-pin ${isActive ? 'active' : ''}">${m.isFree ? '0₽' : '★'}</div>`
    )

    const pm = new ymaps.Placemark(
      [m.lat, m.lng],
      { hintContent: `${m.title} (${formatPrice(m)})` },
      {
        iconLayout: PinLayout,
        iconShape: { type: 'Circle', coordinates: [0, 0], radius: 18 }
      }
    )

    pm.events.add('click', () => {
      selected.value = m
      ymap.setCenter([m.lat, m.lng], Math.max(ymap.getZoom(), 14), { duration: 250 })
      renderMarkers(false)
    })

    return pm
  })

  clusterer.add(placemarks)
  renderUserMarker()
  if (autoFit) fitMapToCityOrMarkers(true)
}

function focusMarker(m: any) {
  selected.value = m
  if (ymap) {
    ymap.setCenter([m.lat, m.lng], 15, { duration: 300 })
  }
  renderMarkers(false)
}

async function locateMeOnMap() {
  const ok = await location.detectLocation()
  if (ok && ymap && location.hasCoords) {
    renderUserMarker()
    ymap.setCenter([location.userLat, location.userLng], 13, { duration: 350 })
  }
}

onMounted(async () => {
  await nextTick()
  if (!mapEl.value) return

  try {
    ymaps = await loadYandexMaps(String(config.public.yandexMapsApiKey || ''))
    const startCenter = location.hasCoords
      ? [location.userLat, location.userLng]
      : [55.0302, 82.9204]

    ymap = new ymaps.Map(
      mapEl.value,
      {
        center: startCenter,
        zoom: 11,
        controls: []
      },
      { suppressMapOpenBlock: true }
    )

    clusterer = new ymaps.Clusterer({
      preset: 'islands#darkOrangeClusterIcons',
      clusterDisableClickZoom: false,
      groupByCoordinates: false
    })
    ymap.geoObjects.add(clusterer)

    const targetId = Number(route.query.clubId)
    if (targetId) {
      const found = markers.value.find((m) => m.id === targetId)
      if (found) {
        selected.value = found
        renderMarkers(false)
        ymap.setCenter([found.lat, found.lng], 15)
        return
      }
    }

    renderMarkers(true)
  } catch (err: any) {
    mapError.value = err?.message || 'Ошибка инициализации Яндекс.Карт'
  }
})

watch(markers, () => {
  if (selected.value && !markers.value.some((m) => m.id === selected.value.id)) {
    selected.value = null
  }
  renderMarkers(true)
})

watch(() => [location.userLat, location.userLng], () => {
  renderUserMarker()
})

onBeforeUnmount(() => {
  if (ymap) {
    ymap.destroy()
    ymap = null
  }
})
</script>

<style scoped>
.map-toolbar {
  padding: 12px 16px; margin-bottom: 16px;
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
}
.toolbar-left { display: flex; gap: 10px; flex-wrap: wrap; flex: 1; }
.toolbar-right { display: flex; gap: 8px; flex-wrap: wrap; }
.map-search { width: 220px; max-width: 100%; }
.map-select { width: 160px; }

.map-layout {
  display: grid; grid-template-columns: 380px minmax(0, 1fr);
  gap: 16px; height: calc(100vh - 215px); min-height: 540px;
}
.map-sidebar { display: flex; flex-direction: column; overflow: hidden; padding: 14px; }
.sidebar-count { font-size: 13px; color: var(--kc-muted); margin-bottom: 12px; }
.empty-list { padding: 24px 8px; text-align: center; color: var(--kc-muted); display: flex; flex-direction: column; gap: 10px; align-items: center; }
.mini-list { overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding-right: 4px; }
.mini-card {
  width: 100%; text-align: left; border: 1px solid var(--kc-border);
  border-top: 2px solid var(--kc-primary); background: var(--kc-subtle);
  border-radius: 8px; padding: 12px; cursor: pointer;
  display: flex; flex-direction: column; gap: 5px;
}
.mini-card.active, .mini-card:hover { background: var(--kc-primary-soft); border-color: var(--kc-primary); }
.mini-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.mini-title { font-size: 13px; color: var(--kc-text); }
.mini-meta { font-size: 12px; color: var(--kc-muted); }
.mini-dist { color: var(--kc-primary); font-weight: 600; }
.mini-rating { font-size: 12px; font-weight: 600; color: var(--kc-star); }

.map-canvas-wrap { position: relative; overflow: hidden; display: flex; flex-direction: column; }
.ymap-box { width: 100%; height: 100%; min-height: 520px; }
.map-loading, .map-overlay-msg {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  background: rgba(255, 255, 255, 0.9); color: var(--kc-muted); padding: 20px; text-align: center;
}

.map-preview {
  position: absolute; left: 16px; right: 16px; bottom: 16px; max-width: 480px;
  background: var(--kc-white); border-radius: 10px; border-top: 3px solid var(--kc-primary);
  box-shadow: var(--kc-shadow-lg); padding: 16px; z-index: 400;
  display: flex; flex-direction: column; gap: 6px;
}
.preview-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.preview-cat { font-size: 11px; font-weight: 600; color: var(--kc-accent); text-transform: uppercase; }
.preview-title { margin: 2px 0 0; font-size: 15px; }
.preview-close { border: none; background: none; font-size: 16px; color: var(--kc-muted); cursor: pointer; }
.preview-meta { font-size: 12px; color: var(--kc-muted); }
.preview-foot { margin-top: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.preview-badges, .preview-links { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }

:global(.kc-ymap-pin) {
  width: 34px; height: 34px; margin-left: -17px; margin-top: -17px;
  border-radius: 50%; background: #6E2130; color: #FFFFFF;
  border: 2px solid #FFFFFF; box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
  font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: transform 0.15s, background 0.15s;
}
:global(.kc-ymap-pin.active) {
  background: #D96878; transform: scale(1.22);
}
:global(.kc-user-pin) {
  width: 18px; height: 18px; margin-left: -9px; margin-top: -9px;
  border-radius: 50%; background: #1976D2; border: 3px solid #FFFFFF;
  box-shadow: 0 0 0 6px rgba(25, 118, 210, 0.25);
}

@media (max-width: 960px) {
  .map-layout { grid-template-columns: 1fr; height: auto; }
  .map-sidebar { order: 2; max-height: 360px; }
  .map-canvas-wrap { order: 1; height: 480px; }
  .ymap-box { min-height: 480px; }
}
@media (max-width: 640px) {
  .map-search, .map-select { width: 100%; }
}
:global([class*="copyrights-pane"]),
:global([class*="gotoymaps"]),
:global([class*="gototech"]),
:global([class*="map-copyrights-promo"]) {
  display: none !important;
}
</style>