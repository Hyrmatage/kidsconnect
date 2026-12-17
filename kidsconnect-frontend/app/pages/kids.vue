<script setup lang="ts">
const user = ref<any>(null)
const children = ref<any[]>([])
const activeChildId = ref<number | null>(null)
const viewMode = ref<'kid' | 'parent'>('kid')
const categories = ref<any[]>([])
const clubs = ref<any[]>([])
const toast = ref('')

const activeChild = computed(() => children.value.find((c) => c.id === activeChildId.value) || null)

const flatInterests = computed(() => {
  const list: { id: number; name: string }[] = []
  for (const root of categories.value) {
    if (root.children?.length) {
      for (const ch of root.children) list.push({ id: ch.id, name: ch.name })
    } else {
      list.push({ id: root.id, name: root.name })
    }
  }
  return list
})

const filteredClubs = computed(() => {
  if (!activeChild.value) return clubs.value
  const age = activeChild.value.age || 8
  const iIds: number[] = activeChild.value.interestIds || []
  return [...clubs.value]
    .filter((c) => c.ageMin <= age && c.ageMax >= age)
    .sort((a, b) => {
      const aMatch = iIds.includes(a.categoryId) ? 1 : 0
      const bMatch = iIds.includes(b.categoryId) ? 1 : 0
      return bMatch - aMatch
    })
})

function isInterestSelected(catId: number) {
  return (activeChild.value?.interestIds || []).includes(catId)
}

function isInWishlist(clubId: number) {
  return (activeChild.value?.wishlistIds || []).includes(clubId)
}

function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => { if (toast.value === msg) toast.value = '' }, 2600)
}

async function loadData() {
  const [meRes, catRes, clubRes]: any[] = await Promise.all([
    $fetch('/api/auth/me'),
    $fetch('/api/categories/tree'),
    $fetch('/api/clubs')
  ])
  user.value = meRes?.user || null
  children.value = meRes?.children || []
  if (!activeChildId.value && children.value.length) activeChildId.value = children.value[0].id
  categories.value = catRes?.categories || []
  clubs.value = clubRes?.clubs || []
}

async function toggleInterest(catId: number) {
  if (!activeChild.value) return
  const cur: number[] = [...(activeChild.value.interestIds || [])]
  const idx = cur.indexOf(catId)
  if (idx >= 0) cur.splice(idx, 1)
  else cur.push(catId)
  const res: any = await $fetch(`/api/children/${activeChild.value.id}`, {
    method: 'PATCH',
    body: { interestIds: cur }
  })
  const cIdx = children.value.findIndex((c) => c.id === activeChild.value.id)
  if (cIdx >= 0 && res?.child) children.value[cIdx] = res.child
  showToast('Интересы сохранены в профиле')
}

async function toggleWishlist(clubId: number) {
  if (!activeChild.value) return
  const res: any = await $fetch(`/api/children/${activeChild.value.id}/wishlist/toggle`, {
    method: 'POST',
    body: { clubId }
  })
  const cIdx = children.value.findIndex((c) => c.id === activeChild.value.id)
  if (cIdx >= 0 && res?.child) children.value[cIdx] = res.child
  showToast(res?.saved ? 'Добавлено в «Хочу сюда» — родитель увидит этот выбор' : 'Убрано из списка желаний')
}

onMounted(loadData)
</script>

<template>
  <div class="kids-wrap">
    <div class="kids-top">
      <div>
        <h1>
          <AppIcon name="sparkles" :size="20" />
          {{ viewMode === 'kid' ? 'Режим ребёнка — выбери, что нравится' : 'Выбор ребёнка — просмотр для родителя' }}
        </h1>
        <p class="sub">
          {{ viewMode === 'kid'
            ? 'Отмечай любимые направления и нажимай «Хочу сюда». Родитель увидит твой список и сможет записать тебя.'
            : 'Здесь собраны интересы и кружки, которые отметил ребёнок. Заявку на запись подтверждает родитель.' }}
        </p>
      </div>
      <div class="mode-switch">
        <button :class="['m-btn', { active: viewMode === 'kid' }]" @click="viewMode = 'kid'">
          <AppIcon name="sparkles" :size="15" /> Ребёнку
        </button>
        <button :class="['m-btn', { active: viewMode === 'parent' }]" @click="viewMode = 'parent'">
          <AppIcon name="user" :size="15" /> Родителю
        </button>
      </div>
    </div>

    <div v-if="toast" class="toast">
      <AppIcon name="check" :size="15" /> {{ toast }}
    </div>

    <div v-if="!user" class="card empty">
      <h2>Войдите в профиль родителя</h2>
      <p class="sub">Чтобы ребёнок мог отмечать интересы и сохранять понравившиеся кружки в свой профиль, сначала выполните вход.</p>
      <NuxtLink to="/login" class="btn-primary">Перейти ко входу</NuxtLink>
    </div>

    <div v-else-if="!children.length" class="card empty">
      <h2>Добавьте профиль ребёнка</h2>
      <p class="sub">Создайте профиль ребёнка в личном кабинете, чтобы открыть персональный подбор занятий.</p>
      <NuxtLink to="/cabinet" class="btn-primary">Открыть личный кабинет</NuxtLink>
    </div>

    <template v-else>
      <div class="child-bar">
        <button
          v-for="ch in children"
          :key="ch.id"
          :class="['child-pill', { active: ch.id === activeChildId }]"
          @click="activeChildId = ch.id"
        >
          <AppIcon name="user" :size="15" />
          <span>{{ ch.name }}, {{ ch.age }} лет</span>
          <span class="cnt">{{ ch.wishlistIds?.length || 0 }}</span>
        </button>
      </div>

      <!-- РЕЖИМ РЕБЁНКА: без цен, телефонов и кнопок отправки заявок -->
      <template v-if="viewMode === 'kid' && activeChild">
        <section class="card">
          <h2>1. Что тебе интересно?</h2>
          <div class="chips">
            <button
              v-for="cat in flatInterests"
              :key="cat.id"
              :class="['chip', { selected: isInterestSelected(cat.id) }]"
              @click="toggleInterest(cat.id)"
            >
              <AppIcon :name="isInterestSelected(cat.id) ? 'check' : 'star'" :size="14" />
              {{ cat.name }}
            </button>
          </div>
        </section>

        <section class="card">
          <h2>2. Выбери кружки, куда хочешь пойти</h2>
          <div class="club-grid">
            <article v-for="club in filteredClubs" :key="club.id" class="club-card">
              <div class="club-cat">{{ club.category?.name }}</div>
              <h3>{{ club.title }}</h3>
              <p class="desc">{{ club.description }}</p>
              <div class="meta">
                <span><AppIcon name="map-pin" :size="14" /> {{ club.city }}</span>
                <span><AppIcon name="users" :size="14" /> {{ club.ageMin }}–{{ club.ageMax }} лет</span>
              </div>
              <button
                :class="['wish-btn', { saved: isInWishlist(club.id) }]"
                @click="toggleWishlist(club.id)"
              >
                <AppIcon name="heart" :size="16" :filled="isInWishlist(club.id)" />
                {{ isInWishlist(club.id) ? 'В списке «Хочу сюда»' : 'Хочу сюда' }}
              </button>
            </article>
          </div>
        </section>
      </template>

      <!-- РЕЖИМ РОДИТЕЛЯ: просмотр выбора ребёнка + переход к записи -->
      <template v-else-if="activeChild">
        <section class="card">
          <h2>Выбор ребёнка: {{ activeChild.name }} ({{ activeChild.wishlistClubs?.length || 0 }})</h2>
          <div v-if="!activeChild.wishlistClubs?.length" class="empty-inline">
            Ребёнок ещё не отметил кружки. Переключитесь в режим «Ребёнку» и выберите понравившиеся занятия.
          </div>
          <div v-else class="club-grid">
            <article v-for="club in activeChild.wishlistClubs" :key="club.id" class="club-card">
              <div class="badge-kid">
                <AppIcon name="heart" :size="13" :filled="true" /> Отметил(а) {{ activeChild.name }}
              </div>
              <h3>{{ club.title }}</h3>
              <div class="meta">
                <span><AppIcon name="map-pin" :size="14" /> {{ club.address }}</span>
                <span>{{ club.isFree ? 'Бесплатно' : `${club.priceAmount} ₽ / ${club.priceUnit}` }}</span>
              </div>
              <div class="parent-actions">
                <NuxtLink :to="`/clubs/${club.id}`" class="btn-primary">Записать ребёнка</NuxtLink>
                <button class="btn-ghost" @click="toggleWishlist(club.id)">Убрать</button>
              </div>
            </article>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.kids-wrap { max-width: 1100px; margin: 20px auto 80px; padding: 0 16px; color: #1f2937; }
.kids-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
.kids-top h1 { margin: 0; font-size: 22px; display: flex; align-items: center; gap: 8px; }
.sub { margin: 6px 0 0; color: #4b5563; font-size: 13.5px; line-height: 1.45; }
.mode-switch { display: flex; gap: 6px; background: #f3f4f6; padding: 4px; border-radius: 10px; }
.m-btn { border: none; background: transparent; padding: 8px 14px; border-radius: 8px; font-weight: 600; font-size: 13px; cursor: pointer; display: flex; align-items: center; gap: 6px; color: #374151; }
.m-btn.active { background: #6b1d2f; color: #fff; }
.toast { background: #dcfce7; color: #166534; padding: 10px 14px; border-radius: 10px; margin-bottom: 14px; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 6px; }
.child-bar { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
.child-pill { border: 1.5px solid #d1d5db; background: #fff; padding: 9px 14px; border-radius: 999px; font-weight: 600; font-size: 13.5px; cursor: pointer; display: flex; align-items: center; gap: 8px; }
.child-pill.active { border-color: #6b1d2f; background: #fdf2f4; color: #6b1d2f; }
.cnt { background: #6b1d2f; color: #fff; font-size: 11px; padding: 2px 7px; border-radius: 99px; }
.card { background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 18px; margin-bottom: 16px; }
.card h2 { margin: 0 0 12px; font-size: 17px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { border: 1.5px solid #d1d5db; background: #fff; padding: 9px 14px; border-radius: 999px; font-size: 13.5px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.chip.selected { background: #6b1d2f; color: #fff; border-color: #6b1d2f; }
.club-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.club-card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 15px; display: flex; flex-direction: column; gap: 8px; background: #fafafa; }
.club-card h3 { margin: 0; font-size: 15.5px; }
.club-cat { font-size: 12px; font-weight: 600; color: #6b1d2f; }
.desc { margin: 0; font-size: 13px; color: #4b5563; line-height: 1.4; flex: 1; }
.meta { display: flex; flex-wrap: wrap; gap: 10px; font-size: 12.5px; color: #4b5563; }
.wish-btn { margin-top: 6px; padding: 10px 14px; border-radius: 10px; border: 1.5px solid #6b1d2f; background: #fff; color: #6b1d2f; font-weight: 700; font-size: 13.5px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 7px; }
.wish-btn.saved { background: #6b1d2f; color: #fff; }
.badge-kid { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #6b1d2f; background: #fdf2f4; padding: 4px 10px; border-radius: 99px; width: fit-content; }
.parent-actions { display: flex; gap: 8px; margin-top: 6px; }
.btn-primary { display: inline-flex; align-items: center; justify-content: center; padding: 9px 14px; border-radius: 9px; background: #6b1d2f; color: #fff; text-decoration: none; font-weight: 600; font-size: 13px; border: none; cursor: pointer; }
.btn-ghost { padding: 9px 12px; border-radius: 9px; border: 1px solid #d1d5db; background: #fff; color: #374151; font-weight: 600; font-size: 13px; cursor: pointer; }
.empty, .empty-inline { text-align: center; padding: 26px 14px; color: #4b5563; }
</style>