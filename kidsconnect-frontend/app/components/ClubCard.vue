<template>
  <article class="kc-card club-card">
    <div class="club-thumb" :style="{ background: thumbBg }">
      <img v-if="club.imageUrl" :src="club.imageUrl" :alt="club.title" class="club-img" />
      <div v-else class="club-thumb-placeholder">
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="M21 15l-5-5L5 21" />
        </svg>
        <span>{{ club.category?.name || 'Секция' }}</span>
      </div>
    </div>

    <div class="club-body">
      <div v-if="reasons && reasons.length" class="club-reasons">
        <span class="kc-badge kc-badge-reason">{{ reasons.join(' • ') }}</span>
      </div>

      <div class="club-top">
        <div>
          <NuxtLink :to="`/clubs/${club.id}`" class="club-title">{{ club.title }}</NuxtLink>
          <div class="club-hash">#{{ club.hashtag || club.category?.name }}</div>
        </div>

        <div class="club-badges">
          <span v-if="club.distanceKm !== null && club.distanceKm !== undefined" class="kc-badge kc-badge-reason">
            📏 {{ club.distanceKm }} км
          </span>
          <span v-if="club.firstFree" class="kc-badge kc-badge-outline">Первое бесплатно</span>
          <span class="kc-badge kc-badge-price">{{ priceLabel }}</span>
          <button
            v-if="auth.isLoggedIn"
            type="button"
            class="fav-btn"
            :class="{ active: localFav }"
            :title="localFav ? 'Убрать из избранного' : 'В избранное'"
            @click="toggleFav"
          >
            {{ localFav ? '♥' : '<AppIcon name="heart" :size="15" />' }}
          </button>
        </div>
      </div>

      <div class="club-meta">
        <div class="meta-row">
          <span class="meta-ico"><AppIcon name="user" :size="15" /></span>
          <span>{{ club.ageMin }}–{{ club.ageMax }} лет</span>
          <span v-if="club.avgRating" class="meta-rating"><AppIcon name="star" :size="15" :filled="true" /> {{ club.avgRating }} ({{ club.reviewsCount }})</span>
        </div>
        <div class="meta-row">
          <span class="meta-ico"><AppIcon name="map" :size="15" /></span>
          <span>{{ club.address }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-ico"><AppIcon name="map-pin" :size="15" /></span>
          <span>{{ club.venueName }}</span>
        </div>
      </div>

      <div class="club-bottom">
        <div class="club-schedule">
          <span class="meta-ico"><AppIcon name="clock" :size="15" /></span>
          <span class="days-text">{{ daysLabel }}</span>
          <div class="slots-list">
            <span v-for="(slot, idx) in slotsList" :key="idx" class="kc-badge kc-badge-slot">
              {{ slot }}
            </span>
          </div>
        </div>

        <NuxtLink :to="`/clubs/${club.id}`" class="kc-btn kc-btn-primary club-more-btn">
          Подробнее
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{
  club: any
  reasons?: string[]
}>()

const auth = useAuthStore()
const localFav = ref(Boolean(props.club.isFavorite))

watch(() => props.club.isFavorite, (v) => {
  localFav.value = Boolean(v)
})

const priceLabel = computed(() => {
  if (props.club.isFree) return 'Бесплатно'
  const unit = props.club.priceUnit ? ` / ${props.club.priceUnit}` : ''
  return `${props.club.priceAmount} руб.${unit}`
})

const firstGroup = computed(() => props.club.groups?.[0] || null)

const daysLabel = computed(() => {
  const days = firstGroup.value?.schedules?.[0]?.daysOfWeek || []
  return days.length ? days.join(', ') : 'По расписанию'
})

const slotsList = computed(() => {
  const scheds = firstGroup.value?.schedules || []
  return scheds.slice(0, 3).map((s: any) => `${s.startTime} - ${s.endTime}`)
})

const thumbBg = computed(() => {
  const palette = ['#ECE7E8', '#E9EDF0', '#EFEBE4', '#E6EFEA']
  return palette[(props.club.id || 0) % palette.length]
})

async function toggleFav() {
  const prev = localFav.value
  localFav.value = !prev
  try {
    const res = await $fetch<{ isFavorite: boolean }>('/api/favorites/toggle', {
      method: 'POST',
      body: { clubId: props.club.id }
    })
    localFav.value = res.isFavorite
  } catch {
    localFav.value = prev
  }
}
</script>

<style scoped>
.club-card { display: flex; gap: 20px; padding: 18px 20px; }
.club-thumb {
  width: 168px; min-width: 168px; height: 168px; border-radius: 8px;
  overflow: hidden; display: flex; align-items: center; justify-content: center;
}
.club-img { width: 100%; height: 100%; object-fit: cover; }
.club-thumb-placeholder {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  color: #8E7F82; font-size: 11px; font-weight: 500; text-align: center; padding: 12px;
}
.club-body { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; }
.club-reasons { display: flex; flex-wrap: wrap; gap: 6px; }
.club-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.club-title { font-size: 16px; font-weight: 600; color: var(--kc-text); display: block; }
.club-title:hover { color: var(--kc-primary); }
.club-hash { font-size: 12px; font-weight: 500; color: var(--kc-accent); margin-top: 3px; }
.club-badges { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.fav-btn {
  width: 28px; height: 28px; border-radius: 6px; border: 1px solid var(--kc-border);
  background: var(--kc-white); color: var(--kc-muted); font-size: 15px; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}
.fav-btn.active { color: var(--kc-accent); border-color: var(--kc-accent); background: var(--kc-primary-soft); }
.club-meta { display: flex; flex-direction: column; gap: 5px; }
.meta-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--kc-muted); }
.meta-ico { font-size: 13px; width: 16px; text-align: center; flex-shrink: 0; }
.meta-rating { margin-left: 8px; color: var(--kc-text); font-weight: 600; font-size: 12px; }
.club-bottom { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 4px; }
.club-schedule { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.days-text { font-size: 13px; font-weight: 500; color: var(--kc-text); }
.slots-list { display: flex; flex-wrap: wrap; gap: 6px; }

@media (max-width: 700px) {
  .club-card { flex-direction: column; padding: 14px; gap: 12px; }
  .club-thumb { width: 100%; height: 150px; }
  .club-top { flex-direction: column; gap: 8px; }
  .club-badges { justify-content: flex-start; }
  .club-bottom { flex-direction: column; align-items: stretch; }
  .club-more-btn { width: 100%; }
}
</style>