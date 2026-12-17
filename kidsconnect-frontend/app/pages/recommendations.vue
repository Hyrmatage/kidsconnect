<template>
  <div class="kc-container">
    <div class="rec-header">
      <div>
        <h1>Персональные рекомендации</h1>
        <p class="rec-sub">
          Город: <strong>{{ location.cityLabel }}</strong> • Подбор по возрасту, полу, интересам и расстоянию
        </p>
      </div>
      <div class="rec-actions">
        <button type="button" class="kc-btn kc-btn-secondary" :disabled="location.detecting" @click="location.detectLocation()">
          {{ location.detecting ? 'Определяем...' : '<AppIcon name="target" :size="15" /> Учесть мою геопозицию' }}
        </button>
        <NuxtLink v-if="auth.isLoggedIn && !auth.isOrganizer" to="/cabinet?tab=children" class="kc-btn kc-btn-secondary">
          Профили детей
        </NuxtLink>
      </div>
    </div>

    <section v-if="auth.isLoggedIn && auth.children.length" class="kc-card profile-panel">
      <div class="kids-row">
        <button
          v-for="child in auth.children"
          :key="child.id"
          type="button"
          class="kc-chip"
          :class="{ active: selectedChildId === child.id }"
          @click="selectedChildId = child.id"
        >
          {{ child.name }}, {{ child.age }} лет
        </button>
      </div>

      <div v-if="activeChild" class="interests-row">
        <span class="kc-label">Интересы профиля:</span>
        <template v-if="activeChild.interests?.length">
          <span v-for="i in activeChild.interests" :key="i.id" class="kc-badge kc-badge-outline">
            #{{ i.name }}
          </span>
        </template>
        <span v-else class="muted">Добавьте интересы в личном кабинете для более точного подбора.</span>
      </div>
    </section>

    <section v-else class="kc-card profile-panel">
      <div class="guest-grid">
        <div class="kc-field">
          <label class="kc-label">Возраст ребёнка</label>
          <select v-model="guestAge" class="kc-select">
            <option value="">Любой</option>
            <option v-for="n in 14" :key="n" :value="String(n + 4)">{{ n + 4 }} лет</option>
          </select>
        </div>

        <div class="kc-field">
          <label class="kc-label">Пол</label>
          <select v-model="guestGender" class="kc-select">
            <option value="ANY">Любой</option>
            <option value="MALE">Мальчик</option>
            <option value="FEMALE">Девочка</option>
          </select>
        </div>
      </div>

      <div class="kc-field" style="margin-top: 12px">
        <span class="kc-label">Выберите интересы ребёнка</span>
        <div class="tags-pick">
          <button
            v-for="cat in allCategories"
            :key="cat.id"
            type="button"
            class="kc-chip"
            :class="{ active: guestInterests.has(cat.id) }"
            @click="toggleGuestInterest(cat.id)"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <div v-if="!auth.isLoggedIn" class="guest-hint">
        <NuxtLink to="/login" class="hint-link">Войдите в аккаунт родителя</NuxtLink>, чтобы сохранить профили детей и получать уведомления.
      </div>
    </section>

    <div v-if="pending" class="kc-card state-box">Подбираем лучшие варианты...</div>

    <div v-else-if="!recommendations.length" class="kc-card state-box">
      <p>В городе <strong>{{ location.cityLabel }}</strong> подходящих кружков по заданным параметрам пока нет.</p>
      <button v-if="location.city" type="button" class="kc-btn kc-btn-primary" @click="location.setCity('')">
        Показать рекомендации по всем городам
      </button>
    </div>

    <div v-else class="rec-list">
      <ClubCard
        v-for="club in recommendations"
        :key="club.id"
        :club="club"
        :reasons="club.reasons"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const auth = useAuthStore()
const location = useLocationStore()

const selectedChildId = ref<number | null>(auth.children[0]?.id ?? null)
const guestAge = ref('10')
const guestGender = ref('ANY')
const guestInterests = ref<Set<number>>(new Set())

watch(() => auth.children, (list) => {
  if (list[0] && !selectedChildId.value) {
    selectedChildId.value = list[0].id
  }
}, { immediate: true })

const { data: catData } = await useFetch<{ categories: any[] }>('/api/categories/tree')

const allCategories = computed(() => {
  const list: Array<{ id: number; name: string }> = []
  for (const root of catData.value?.categories || []) {
    list.push({ id: root.id, name: root.name })
    for (const sub of root.children || []) {
      list.push({ id: sub.id, name: sub.name })
    }
  }
  return list
})

const queryParams = computed(() => {
  const p: Record<string, string> = {}
  if (location.city) p.city = location.city
  if (location.hasCoords) {
    p.lat = String(location.userLat)
    p.lng = String(location.userLng)
  }
  if (auth.isLoggedIn && selectedChildId.value) {
    p.childId = String(selectedChildId.value)
    return p
  }
  if (guestAge.value) p.age = guestAge.value
  if (guestGender.value !== 'ANY') p.gender = guestGender.value
  if (guestInterests.value.size) p.interestIds = Array.from(guestInterests.value).join(',')
  return p
})

const { data: recData, pending } = await useFetch<{ child: any; recommendations: any[] }>('/api/recommendations', {
  query: queryParams,
  watch: [queryParams]
})

const activeChild = computed(() => recData.value?.child || null)
const recommendations = computed(() => recData.value?.recommendations || [])

function toggleGuestInterest(id: number) {
  const next = new Set(guestInterests.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  guestInterests.value = next
}
</script>

<style scoped>
.rec-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
.rec-header h1 { margin: 0 0 6px; font-size: 24px; }
.rec-sub { margin: 0; color: var(--kc-muted); font-size: 13px; }
.rec-actions { display: flex; gap: 8px; flex-wrap: wrap; }
.profile-panel { padding: 20px; margin-bottom: 22px; }
.kids-row, .interests-row, .tags-pick { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.interests-row { margin-top: 14px; }
.guest-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 220px)); gap: 14px; }
.guest-hint { margin-top: 14px; font-size: 12px; color: var(--kc-muted); }
.hint-link { color: var(--kc-primary); font-weight: 600; }
.rec-list { display: flex; flex-direction: column; gap: 16px; }
.state-box { padding: 32px; text-align: center; color: var(--kc-muted); }
.muted { color: var(--kc-muted); font-size: 13px; }
@media (max-width: 640px) { .guest-grid { grid-template-columns: 1fr; } }
</style>