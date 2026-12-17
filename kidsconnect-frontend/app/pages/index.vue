<template>
  <div class="kc-container">
    <div class="top-controls">
      <div class="controls-left">
        <div class="search-wrap">
          <span class="search-ico"><AppIcon name="search" :size="15" /></span>
          <input
            v-model="q"
            type="search"
            class="kc-input search-input"
            placeholder="Поиск кружка, района, площадки..."
          />
        </div>

        <div class="pricing-tabs">
          <button
            v-for="tab in pricingTabs"
            :key="tab.value"
            type="button"
            class="tab-btn"
            :class="{ active: pricing === tab.value }"
            @click="pricing = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <button
          type="button"
          class="kc-btn kc-btn-secondary near-btn"
          :class="{ 'near-active': sortByDistance }"
          :disabled="location.detecting"
          @click="toggleNearby"
        >
          {{ location.detecting ? 'Определяем...' : sortByDistance ? '<AppIcon name="target" :size="15" /> Сначала ближайшие ✓' : '<AppIcon name="target" :size="15" /> Рядом со мной' }}
        </button>
      </div>

      <div class="controls-right">
        <button type="button" class="kc-btn kc-btn-secondary mobile-filter-btn" @click="mobileFiltersOpen = true">
          Фильтры {{ activeFilterCount ? `(${activeFilterCount})` : '' }}
        </button>
        <NuxtLink to="/map" class="kc-btn kc-btn-secondary">
          На карте <AppIcon name="map-pin" :size="15" />
        </NuxtLink>
      </div>
    </div>

    <div v-if="location.city" class="city-bar">
      <span>Показаны кружки в городе: <strong>{{ location.city }}</strong> ({{ clubsData?.total ?? 0 }})</span>
      <button type="button" class="kc-link-inline" @click="location.setCity('')">Показать все города</button>
    </div>

    <div class="catalog-grid">
      <section class="catalog-feed">
        <div v-if="pending" class="state-card kc-card">Загружаем кружки...</div>

        <div v-else-if="groupedClubs.length === 0" class="state-card kc-card">
          <h3>Подходящих кружков не найдено</h3>
          <p v-if="location.city">
            В городе <strong>{{ location.city }}</strong> по выбранным параметрам кружков пока нет.
          </p>
          <p v-else>Попробуйте изменить параметры поиска или сбросить фильтры.</p>
          <div class="empty-actions">
            <button v-if="location.city" type="button" class="kc-btn kc-btn-primary" @click="location.setCity('')">
              Показать все города
            </button>
            <button type="button" class="kc-btn kc-btn-secondary" @click="resetFilters">Сбросить фильтры</button>
          </div>
        </div>

        <div v-else class="groups-wrap">
          <div v-for="group in groupedClubs" :key="group.title" class="category-block">
            <h2 class="section-heading">{{ group.title }}</h2>
            <div class="cards-stack">
              <ClubCard v-for="club in group.items" :key="club.id" :club="club" />
            </div>
          </div>
        </div>
      </section>

      <div class="sidebar-col">
        <h2 class="section-heading">Фильтры</h2>
        <FilterSidebar
          :categories="categoriesData?.categories || []"
          v-model:age="age"
          v-model:gender="gender"
          v-model:category-id="categoryId"
          v-model:day="day"
          v-model:time-of-day="timeOfDay"
          @reset="resetFilters"
        />
      </div>
    </div>

    <!-- Мобильный Drawer фильтров -->
    <div v-if="mobileFiltersOpen" class="kc-modal-backdrop" @click.self="mobileFiltersOpen = false">
      <div class="kc-modal drawer-modal">
        <div class="drawer-head">
          <h2>Фильтры</h2>
          <button type="button" class="close-btn" @click="mobileFiltersOpen = false">✕</button>
        </div>
        <FilterSidebar
          :categories="categoriesData?.categories || []"
          v-model:age="age"
          v-model:gender="gender"
          v-model:category-id="categoryId"
          v-model:day="day"
          v-model:time-of-day="timeOfDay"
          @reset="resetFilters"
        />
        <button type="button" class="kc-btn kc-btn-primary drawer-apply" @click="mobileFiltersOpen = false">
          Показать кружки ({{ clubsData?.total ?? 0 }})
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const location = useLocationStore()

const q = ref(String(route.query.q || ''))
const pricing = ref(String(route.query.pricing || 'all'))
const age = ref(String(route.query.age || ''))
const gender = ref(String(route.query.gender || ''))
const categoryId = ref(String(route.query.categoryId || ''))
const day = ref(String(route.query.day || ''))
const timeOfDay = ref(String(route.query.timeOfDay || ''))
const sortByDistance = ref(false)
const mobileFiltersOpen = ref(false)

const pricingTabs = [
  { value: 'all', label: 'Все' },
  { value: 'paid', label: 'Платные' },
  { value: 'free', label: 'Бесплатные' }
]

const activeFilterCount = computed(() =>
[age.value, gender.value, categoryId.value, day.value, timeOfDay.value].filter(Boolean).length
)

const apiQuery = computed(() => {
  const params: Record<string, string> = {}
  if (location.city) params.city = location.city
  if (q.value.trim()) params.q = q.value.trim()
  if (pricing.value && pricing.value !== 'all') params.pricing = pricing.value
  if (age.value) params.age = age.value
  if (gender.value) params.gender = gender.value
  if (categoryId.value) params.categoryId = categoryId.value
  if (location.hasCoords) {
    params.lat = String(location.userLat)
    params.lng = String(location.userLng)
  }
  if (sortByDistance.value && location.hasCoords) {
    params.sort = 'distance'
  if (day.value) params.day = day.value
  if (timeOfDay.value) params.timeOfDay = timeOfDay.value
  }
  return params
})

const catQuery = computed(() => (location.city ? { city: location.city } : {}))

watch(apiQuery, (next) => {
  const urlParams = { ...next }
  delete urlParams.lat
  delete urlParams.lng
  router.replace({ query: urlParams })
})

const { data: categoriesData } = await useFetch<{ categories: any[] }>('/api/categories/tree', {
  query: catQuery,
  watch: [catQuery]
})

const { data: clubsData, pending } = await useFetch<{ total: number; clubs: any[] }>('/api/clubs', {
  query: apiQuery,
  watch: [apiQuery]
})

const groupedClubs = computed(() => {
  const list = clubsData.value?.clubs || []
  if (sortByDistance.value && location.hasCoords) {
    return list.length ? [{ title: 'Ближайшие кружки рядом с вами', items: list }] : []
  }
  const map = new Map<string, any[]>()
  for (const club of list) {
    const groupTitle = club.category?.parent?.name || club.category?.name || 'Другие направления'
    if (!map.has(groupTitle)) map.set(groupTitle, [])
    map.get(groupTitle)!.push(club)
  }
  return Array.from(map.entries()).map(([title, items]) => ({ title, items }))
})

async function toggleNearby() {
  if (sortByDistance.value) {
    sortByDistance.value = false
    return
  }
  if (!location.hasCoords) {
    const ok = await location.detectLocation()
    if (!ok) return
  }
  sortByDistance.value = true
}

function resetFilters() {
  q.value = ''
  pricing.value = 'all'
  age.value = ''
  gender.value = ''
  categoryId.value = ''
  day.value = ''
  timeOfDay.value = ''
  sortByDistance.value = false
}
</script>

<style scoped>
.top-controls {
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; margin-bottom: 16px; flex-wrap: wrap;
}
.controls-left { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex: 1; }
.search-wrap { position: relative; width: 260px; max-width: 100%; }
.search-ico { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); font-size: 13px; pointer-events: none; }
.search-input { padding-left: 34px; }
.pricing-tabs { display: inline-flex; gap: 4px; }
.tab-btn {
  padding: 8px 13px; border-radius: 6px; border: 1px solid transparent;
  background: transparent; color: var(--kc-muted); font-size: 13px; font-weight: 500; cursor: pointer;
}
.tab-btn.active { background: var(--kc-white); border-color: var(--kc-border); color: var(--kc-text); font-weight: 600; }
.near-active { background: var(--kc-primary-soft); border-color: var(--kc-primary); color: var(--kc-primary); font-weight: 600; }

.city-bar {
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 10px 16px; margin-bottom: 18px; border-radius: 8px;
  background: var(--kc-white); border-left: 3px solid var(--kc-primary); font-size: 13px;
}
.kc-link-inline { border: none; background: none; color: var(--kc-primary); font-weight: 600; font-size: 13px; cursor: pointer; }

.controls-right { display: flex; gap: 10px; }
.mobile-filter-btn { display: none; }
.catalog-grid { display: grid; grid-template-columns: minmax(0, 1fr) 282px; gap: 24px; align-items: start; }
.section-heading { margin: 0 0 14px; font-size: 20px; font-weight: 600; }
.groups-wrap { display: flex; flex-direction: column; gap: 28px; }
.cards-stack { display: flex; flex-direction: column; gap: 16px; }
.state-card { padding: 36px 24px; text-align: center; }
.state-card h3 { margin: 0 0 8px; }
.state-card p { margin: 0 0 16px; color: var(--kc-muted); }
.empty-actions { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
.drawer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.drawer-head h2 { margin: 0; font-size: 18px; }
.close-btn { border: none; background: none; font-size: 18px; cursor: pointer; }
.drawer-apply { width: 100%; margin-top: 14px; padding: 12px; }

@media (max-width: 960px) {
  .catalog-grid { grid-template-columns: 1fr; }
  .sidebar-col { display: none; }
  .mobile-filter-btn { display: inline-flex; }
}
@media (max-width: 640px) {
  .search-wrap { width: 100%; }
  .controls-right { width: 100%; }
  .controls-right > * { flex: 1; }
}
</style>