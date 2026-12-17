<template>
  <div class="kc-container">
    <div v-if="!auth.isLoggedIn" class="kc-card empty-card">
      <h2>Требуется вход в личный кабинет</h2>
      <p>Войдите как родитель или педагог, чтобы управлять заявками, профилями детей или кружками.</p>
      <NuxtLink to="/login?redirect=/cabinet" class="kc-btn kc-btn-primary">Войти в аккаунт</NuxtLink>
    </div>

    <div v-else class="cabinet-grid">
      <!-- Левое меню -->
      <aside class="kc-card cab-sidebar">
        <div class="user-summary">
          <div class="user-role">{{ auth.isOrganizer ? 'Педагог / руководитель' : 'Родитель' }}</div>
          <div class="user-name">{{ auth.user?.fullName }}</div>
          <div class="user-email">{{ auth.user?.email }}</div>
        </div>

        <nav class="cab-nav">
          <button
            v-for="item in menuItems"
            :key="item.key"
            type="button"
            class="cab-nav-btn"
            :class="{ active: activeTab === item.key }"
            @click="activeTab = item.key"
          >
            <span>{{ item.label }}</span>
            <span v-if="item.count" class="nav-count">{{ item.count }}</span>
          </button>
        </nav>
      </aside>

      <!-- Правая рабочая область -->
      <section class="cab-content">
        <!-- Вкладка: ЗАЯВКИ (Родитель или Педагог) -->
        <div v-if="activeTab === 'enrollments'" class="tab-stack">
          <div class="tab-head">
            <h2>{{ auth.isOrganizer ? 'Входящие заявки на запись' : 'Мои заявки в кружки' }}</h2>
            <NuxtLink v-if="!auth.isOrganizer" to="/" class="kc-btn kc-btn-primary">Найти кружок</NuxtLink>
          </div>

          <div v-if="!enrollments.length" class="kc-card empty-card">
            <p>{{ auth.isOrganizer ? 'Входящих заявок пока нет.' : 'Вы ещё не отправляли заявок на запись.' }}</p>
          </div>

          <div v-else class="cards-col">
            <div v-for="enr in enrollments" :key="enr.id" class="kc-card enr-card">
              <div class="enr-top">
                <div>
                  <NuxtLink :to="`/clubs/${enr.group.club.id}`" class="enr-title">
                    {{ enr.group.club.title }}
                  </NuxtLink>
                  <div class="enr-sub">
                    Ребёнок: <strong>{{ enr.child.name }}</strong> ({{ enr.child.age }} лет) • Группа: {{ enr.group.title }}
                  </div>
                </div>
                <span class="kc-badge" :class="statusClass(enr.status)">
                  {{ statusLabel(enr.status) }}
                </span>
              </div>

              <div class="enr-meta">
                <div v-if="enr.schedule">
                  <AppIcon name="clock" :size="15" /> {{ enr.schedule.daysOfWeek.join(', ') }} • {{ enr.schedule.startTime }}–{{ enr.schedule.endTime }}
                </div>
                <div><AppIcon name="map-pin" :size="15" /> {{ enr.group.club.venueName }} — {{ enr.group.club.address }}</div>
                <div v-if="auth.isOrganizer">
                  <AppIcon name="user" :size="15" /> Родитель: {{ enr.user.fullName }} • 📞 {{ enr.parentPhone }}
                </div>
                <div v-if="enr.comment">💬 Комментарий: {{ enr.comment }}</div>
                <div v-if="enr.rejectionReason" class="reject-reason">
                  Причина отклонения: {{ enr.rejectionReason }}
                </div>
              </div>

              <div class="enr-actions">
                <template v-if="auth.isOrganizer">
                  <button
                    v-if="enr.status === 'PENDING'"
                    type="button"
                    class="kc-btn kc-btn-success"
                    @click="updateEnrollmentStatus(enr.id, 'APPROVED')"
                  >
                    Одобрить
                  </button>
                  <button
                    v-if="enr.status === 'PENDING' && rejectingId !== enr.id"
                    type="button"
                    class="kc-btn kc-btn-danger-outline"
                    @click="startReject(enr.id)"
                  >
                    Отклонить
                  </button>
                  <div v-if="rejectingId === enr.id" class="reject-inline">
                    <input
                      v-model="rejectReason"
                      class="kc-input"
                      placeholder="Причина отклонения (необязательно)"
                    />
                    <button
                      type="button"
                      class="kc-btn kc-btn-danger-outline"
                      @click="confirmReject(enr.id)"
                    >
                      Подтвердить
                    </button>
                    <button
                      type="button"
                      class="kc-btn kc-btn-ghost"
                      @click="rejectingId = null"
                    >
                      Отмена
                    </button>
                  </div>
                </template>
                <template v-else>
                  <NuxtLink :to="`/clubs/${enr.group.club.id}`" class="kc-btn kc-btn-secondary">
                    Открыть кружок
                  </NuxtLink>
                  <button
                    v-if="enr.status === 'PENDING' || enr.status === 'APPROVED'"
                    type="button"
                    class="kc-btn kc-btn-ghost"
                    @click="updateEnrollmentStatus(enr.id, 'CANCELLED')"
                  >
                    Отменить заявку
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка: МОИ ДЕТИ (Родитель) -->
        <div v-if="activeTab === 'children' && !auth.isOrganizer" class="tab-stack">
          <div class="tab-head">
            <h2>Профили детей</h2>
            <button type="button" class="kc-btn kc-btn-primary" @click="showChildModal = true">
              + Добавить ребёнка
            </button>
          </div>

          <div v-if="!childrenList.length" class="kc-card empty-card">
            <p>Добавьте профиль ребёнка и отметьте его интересы — сервис автоматически подберёт лучшие кружки.</p>
          </div>

          <div v-else class="cards-col">
            <div v-for="child in childrenList" :key="child.id" class="kc-card child-card">
              <div class="enr-top">
                <div>
                  <strong class="enr-title">{{ child.name }}</strong>
                  <div class="enr-sub">
                    {{ child.age }} лет • {{ child.gender === 'MALE' ? 'Мальчик' : child.gender === 'FEMALE' ? 'Девочка' : 'Пол не указан' }}
                  </div>
                </div>
                <div class="enr-actions">
                  <NuxtLink to="/recommendations" class="kc-btn kc-btn-secondary">Подобрать кружки</NuxtLink>
                  <button type="button" class="kc-btn kc-btn-ghost" @click="deleteChild(child.id)">Удалить</button>
                </div>
              </div>

              <div class="child-interests">
                <span class="kc-label">Интересы (кликните, чтобы включить или убрать):</span>
                <div class="chips-wrap">
                  <button
                    v-for="cat in allCategories"
                    :key="cat.id"
                    type="button"
                    class="kc-chip"
                    :class="{ active: child.interests.some((i: any) => i.id === cat.id) }"
                    @click="toggleChildInterest(child, cat.id)"
                  >
                    {{ cat.name }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка: ИЗБРАННОЕ (Родитель) -->
        <div v-if="activeTab === 'favorites' && !auth.isOrganizer" class="tab-stack">
          <div class="tab-head">
            <h2>Избранные кружки</h2>
          </div>
          <div v-if="!favorites.length" class="kc-card empty-card">
            <p>Вы пока не добавили кружки в избранное. Нажмите <AppIcon name="heart" :size="15" /> на карточке понравившейся секции.</p>
          </div>
          <div v-else class="cards-col">
            <ClubCard v-for="club in favorites" :key="club.id" :club="club" />
          </div>
        </div>

        <!-- Вкладка: МОИ КРУЖКИ (Педагог) -->
        <div v-if="activeTab === 'clubs' && auth.isOrganizer" class="tab-stack">
          <div class="tab-head">
            <h2>Мои кружки и секции</h2>
            <button type="button" class="kc-btn kc-btn-primary" @click="openCreateClub()">
              + Добавить кружок
            </button>
          </div>

          <div v-if="!organizerClubs.length" class="kc-card empty-card">
            <p>У вас пока нет созданных кружков.</p>
          </div>

          <div v-else class="cards-col">
            <div v-for="club in organizerClubs" :key="club.id" class="kc-card enr-card">
              <div class="enr-top">
                <div>
                  <NuxtLink :to="`/clubs/${club.id}`" class="enr-title">{{ club.title }}</NuxtLink>
                  <div class="enr-sub">
                    {{ club.city }} • {{ club.category?.name }} • {{ club.ageMin }}–{{ club.ageMax }} лет • {{ club.venueName }}
                  </div>
                </div>
                <div class="enr-badges">
                  <span class="kc-badge" :class="club.enrollmentOpen ? 'kc-badge-success' : 'kc-badge-outline'">
                    {{ club.enrollmentOpen ? 'Набор открыт' : 'Справочная' }}
                  </span>
                  <span class="kc-badge kc-badge-price">
                    {{ club.isFree ? 'Бесплатно' : `${club.priceAmount} ₽ / ${club.priceUnit || 'мес.'}` }}
                  </span>
                </div>
              </div>

              <div v-for="g in club.groups" :key="g.id" class="enr-meta">
                <div><AppIcon name="users" :size="15" /> {{ g.title }} — занято {{ g.enrolledCount }} из {{ g.capacity }} мест ({{ g.coachName }})</div>
              </div>

              <div class="enr-actions">
                <NuxtLink :to="`/clubs/${club.id}`" class="kc-btn kc-btn-secondary">Страница кружка</NuxtLink>
                <button type="button" class="kc-btn kc-btn-secondary" @click="openEditClub(club)">Редактировать</button>
                <button type="button" class="kc-btn kc-btn-danger-outline" @click="deleteClub(club.id)">Удалить</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Вкладка: УВЕДОМЛЕНИЯ -->
        <div v-if="activeTab === 'notifications'" class="tab-stack">
          <div class="tab-head">
            <h2>История уведомлений</h2>
            <button
              v-if="auth.unreadNotifications > 0"
              type="button"
              class="kc-btn kc-btn-secondary"
              @click="auth.markAllNotificationsRead()"
            >
              Отметить все прочитанными
            </button>
          </div>

          <div v-if="!auth.notifications.length" class="kc-card empty-card">
            <p>Уведомлений пока нет.</p>
          </div>

          <div v-else class="cards-col">
            <div
              v-for="n in auth.notifications"
              :key="n.id"
              class="kc-card notif-card"
              :class="{ unread: !n.isRead }"
            >
              <div class="enr-top">
                <strong>{{ n.title }}</strong>
                <span class="enr-sub">{{ new Date(n.createdAt).toLocaleString('ru-RU') }}</span>
              </div>
              <p class="notif-body">{{ n.message }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Модалка: Добавить ребёнка -->
    <div v-if="showChildModal" class="kc-modal-backdrop" @click.self="showChildModal = false">
      <div class="kc-modal">
        <div class="modal-head">
          <h3>Новый профиль ребёнка</h3>
          <button type="button" class="close-btn" @click="showChildModal = false">✕</button>
        </div>

        <form class="modal-form" @submit.prevent="createChild">
          <div class="kc-field">
            <label class="kc-label">Имя</label>
            <input v-model="childForm.name" class="kc-input" placeholder="Например, Максим" required />
          </div>
          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Дата рождения</label>
              <input v-model="childForm.birthDate" type="date" class="kc-input" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Пол</label>
              <select v-model="childForm.gender" class="kc-select">
                <option value="MALE">Мальчик</option>
                <option value="FEMALE">Девочка</option>
              </select>
            </div>
          </div>
          <div class="kc-field">
            <span class="kc-label">Интересы</span>
            <div class="chips-wrap">
              <button
                v-for="cat in allCategories"
                :key="cat.id"
                type="button"
                class="kc-chip"
                :class="{ active: childForm.interestIds.includes(cat.id) }"
                @click="toggleFormInterest(cat.id)"
              >
                {{ cat.name }}
              </button>
            </div>
          </div>
          <button type="submit" class="kc-btn kc-btn-primary">Сохранить профиль</button>
        </form>
      </div>
    </div>

    <!-- Модалка: Добавить / Редактировать кружок (Педагог) -->
    <div v-if="showClubModal" class="kc-modal-backdrop" @click.self="showClubModal = false">
      <div class="kc-modal club-modal">
        <div class="modal-head">
          <h3>{{ editingClubId ? 'Редактировать кружок' : 'Добавить новый кружок' }}</h3>
          <button type="button" class="close-btn" @click="showClubModal = false">✕</button>
        </div>

        <form class="modal-form" @submit.prevent="saveClub">
          <div class="kc-field">
            <label class="kc-label">Название кружка</label>
            <input v-model="clubForm.title" class="kc-input" placeholder="Например, Шахматы для начинающих" required />
          </div>

          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Направление</label>
              <select v-model.number="clubForm.categoryId" class="kc-select" required>
                <option v-for="cat in allCategories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div class="kc-field">
              <label class="kc-label">Пол</label>
              <select v-model="clubForm.genderAllowed" class="kc-select">
                <option value="ANY">Любой</option>
                <option value="MALE">Мальчики</option>
                <option value="FEMALE">Девочки</option>
              </select>
            </div>
          </div>

          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Возраст от</label>
              <input v-model.number="clubForm.ageMin" type="number" min="3" max="18" class="kc-input" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Возраст до</label>
              <input v-model.number="clubForm.ageMax" type="number" min="3" max="18" class="kc-input" required />
            </div>
          </div>

          <div class="check-row">
            <label><input v-model="clubForm.isFree" type="checkbox" /> Бесплатные занятия</label>
            <label><input v-model="clubForm.firstFree" type="checkbox" /> Первое бесплатно</label>
            <label><input v-model="clubForm.enrollmentOpen" type="checkbox" /> Набор открыт</label>
          </div>

          <div v-if="!clubForm.isFree" class="two-col">
            <div class="kc-field">
              <label class="kc-label">Стоимость (руб.)</label>
              <input v-model.number="clubForm.priceAmount" type="number" min="0" class="kc-input" />
            </div>
            <div class="kc-field">
              <label class="kc-label">За период</label>
              <input v-model="clubForm.priceUnit" class="kc-input" placeholder="месяц" />
            </div>
          </div>

          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Город</label>
              <input v-model="clubForm.city" class="kc-input" placeholder="Например, Новосибирск" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Площадка (ФОК / школа)</label>
              <input v-model="clubForm.venueName" class="kc-input" placeholder="ФОК «Юбилейный»" required />
            </div>
          </div>

          <div class="kc-field">
            <label class="kc-label">Адрес (определится на Яндекс.Карте автоматически)</label>
            <input v-model="clubForm.address" class="kc-input" placeholder="ул. Ленина, д. 12" required />
          </div>

          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">ФИО педагога</label>
              <input v-model="clubForm.coachName" class="kc-input" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Мест в группе</label>
              <input v-model.number="clubForm.capacity" type="number" min="1" max="100" class="kc-input" />
            </div>
          </div>

          <div class="kc-field">
            <span class="kc-label">Дни занятий</span>
            <div class="chips-wrap">
              <button
                v-for="d in ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']"
                :key="d"
                type="button"
                class="kc-chip"
                :class="{ active: clubForm.daysOfWeek.includes(d) }"
                @click="toggleClubDay(d)"
              >
                {{ d }}
              </button>
            </div>
          </div>

          <div class="two-col">
            <div class="kc-field">
              <label class="kc-label">Начало</label>
              <input v-model="clubForm.startTime" type="time" class="kc-input" required />
            </div>
            <div class="kc-field">
              <label class="kc-label">Окончание</label>
              <input v-model="clubForm.endTime" type="time" class="kc-input" required />
            </div>
          </div>

          <div class="kc-field">
            <label class="kc-label">Описание кружка</label>
            <textarea v-model="clubForm.description" class="kc-textarea" required />
          </div>

          <div class="kc-field">
            <label class="kc-label">Базовая программа обучения</label>
            <textarea
              v-model="clubForm.programBasic"
              class="kc-textarea"
              :placeholder="editingClubId ? 'Оставьте пустым, чтобы сохранить текущую программу' : 'Темы и часы обучения...'"
            />
          </div>

          <div v-if="clubError" class="kc-alert-error">{{ clubError }}</div>
          <button type="submit" class="kc-btn kc-btn-primary">
            {{ editingClubId ? 'Сохранить изменения' : 'Опубликовать кружок' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const auth = useAuthStore()
const location = useLocationStore()

const activeTab = ref(String(route.query.tab || 'enrollments'))
const enrollments = ref<any[]>([])
const childrenList = ref<any[]>([])
const favorites = ref<any[]>([])
const organizerClubs = ref<any[]>([])

const showChildModal = ref(false)
const showClubModal = ref(false)
const editingClubId = ref<number | null>(null)
const clubError = ref('')
const rejectingId = ref<number | null>(null)
const rejectReason = ref('')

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

const childForm = reactive({
  name: '',
  birthDate: '2017-06-01',
  gender: 'MALE' as 'MALE' | 'FEMALE',
  interestIds: [] as number[]
})

const clubForm = reactive({
  title: '',
  categoryId: 0,
  genderAllowed: 'ANY' as 'ANY' | 'MALE' | 'FEMALE',
  ageMin: 7,
  ageMax: 15,
  isFree: true,
  firstFree: false,
  enrollmentOpen: true,
  priceAmount: 3000,
  priceUnit: 'месяц',
  city: 'Новосибирск',
  venueName: '',
  address: '',
  coachName: auth.user?.fullName || '',
  capacity: 20,
  daysOfWeek: ['Пн', 'Ср', 'Пт'],
  startTime: '17:00',
  endTime: '18:30',
  description: '',
  programBasic: ''
})

watch(allCategories, (list) => {
  if (list[0] && !clubForm.categoryId) {
    clubForm.categoryId = list[0].id
  }
}, { immediate: true })

const menuItems = computed(() => {
  if (auth.isOrganizer) {
    return [
      { key: 'enrollments', label: 'Входящие заявки', count: enrollments.value.filter((e) => e.status === 'PENDING').length },
      { key: 'clubs', label: 'Мои кружки', count: organizerClubs.value.length },
      { key: 'notifications', label: 'Уведомления', count: auth.unreadNotifications }
    ]
  }
  return [
    { key: 'enrollments', label: 'Мои заявки', count: enrollments.value.length },
    { key: 'children', label: 'Мои дети', count: childrenList.value.length },
    { key: 'favorites', label: 'Избранное', count: favorites.value.length },
    { key: 'notifications', label: 'Уведомления', count: auth.unreadNotifications }
  ]
})

async function loadCabinetData() {
  if (!auth.isLoggedIn) return
  const [enrRes] = await Promise.all([
    $fetch<{ enrollments: any[] }>('/api/enrollments'),
    auth.fetchNotifications()
  ])
  enrollments.value = enrRes.enrollments

  if (auth.isOrganizer) {
    const orgRes = await $fetch<{ clubs: any[] }>('/api/organizer/clubs')
    organizerClubs.value = orgRes.clubs
  } else {
    const [chRes, favRes] = await Promise.all([
      $fetch<{ children: any[] }>('/api/children'),
      $fetch<{ clubs: any[] }>('/api/favorites')
    ])
    childrenList.value = chRes.children
    favorites.value = favRes.clubs
  }
}

onMounted(loadCabinetData)

function statusLabel(st: string) {
  const map: Record<string, string> = {
    PENDING: 'На рассмотрении',
    APPROVED: 'Одобрена',
    REJECTED: 'Отклонена',
    CANCELLED: 'Отменена'
  }
  return map[st] || st
}

function statusClass(st: string) {
  if (st === 'APPROVED') return 'kc-badge-success'
  if (st === 'PENDING') return 'kc-badge-warning'
  return 'kc-badge-error'
}

async function updateEnrollmentStatus(id: number, status: 'APPROVED' | 'REJECTED' | 'CANCELLED', rejectionReason?: string) {
  await $fetch(`/api/enrollments/${id}`, {
    method: 'PATCH',
    body: { status, rejectionReason }
  })
  await loadCabinetData()
}

function startReject(id: number) {
  rejectingId.value = id
  rejectReason.value = ''
}

async function confirmReject(id: number) {
  await updateEnrollmentStatus(id, 'REJECTED', rejectReason.value.trim() || undefined)
  rejectingId.value = null
  rejectReason.value = ''
}

function toggleFormInterest(catId: number) {
  const idx = childForm.interestIds.indexOf(catId)
  if (idx >= 0) childForm.interestIds.splice(idx, 1)
  else childForm.interestIds.push(catId)
}

async function createChild() {
  await $fetch('/api/children', {
    method: 'POST',
    body: { ...childForm }
  })
  childForm.name = ''
  childForm.interestIds = []
  showChildModal.value = false
  await auth.fetchMe()
  await loadCabinetData()
}

async function toggleChildInterest(child: any, catId: number) {
  const current = child.interests.map((i: any) => i.id)
  const next = current.includes(catId) ? current.filter((x: number) => x !== catId) : [...current, catId]
  await $fetch(`/api/children/${child.id}`, {
    method: 'PATCH',
    body: { interestIds: next }
  })
  await auth.fetchMe()
  await loadCabinetData()
}

async function deleteChild(id: number) {
  await $fetch(`/api/children/${id}`, { method: 'DELETE' })
  await auth.fetchMe()
  await loadCabinetData()
}

function toggleClubDay(day: string) {
  const idx = clubForm.daysOfWeek.indexOf(day)
  if (idx >= 0 && clubForm.daysOfWeek.length > 1) clubForm.daysOfWeek.splice(idx, 1)
  else if (idx < 0) clubForm.daysOfWeek.push(day)
}

function openCreateClub() {
  editingClubId.value = null
  clubError.value = ''
  Object.assign(clubForm, {
    title: '',
    categoryId: allCategories.value[0]?.id || 0,
    genderAllowed: 'ANY',
    ageMin: 7,
    ageMax: 15,
    isFree: true,
    firstFree: false,
    enrollmentOpen: true,
    priceAmount: 3000,
    priceUnit: 'месяц',
    city: location.city || 'Новосибирск',
    venueName: '',
    address: '',
    coachName: auth.user?.fullName || '',
    capacity: 20,
    daysOfWeek: ['Пн', 'Ср', 'Пт'],
    startTime: '17:00',
    endTime: '18:30',
    description: '',
    programBasic: ''
  })
  showClubModal.value = true
}

function openEditClub(club: any) {
  editingClubId.value = club.id
  clubError.value = ''
  const g = club.groups?.[0]
  const s = g?.schedules?.[0]
  Object.assign(clubForm, {
    title: club.title,
    categoryId: club.category?.id || allCategories.value[0]?.id || 0,
    genderAllowed: club.genderAllowed || 'ANY',
    ageMin: club.ageMin,
    ageMax: club.ageMax,
    isFree: club.isFree,
    firstFree: club.firstFree,
    enrollmentOpen: club.enrollmentOpen,
    priceAmount: club.priceAmount || 0,
    priceUnit: club.priceUnit || 'месяц',
    city: club.city || 'Новосибирск',
    venueName: club.venueName,
    address: club.address,
    coachName: g?.coachName || auth.user?.fullName || '',
    capacity: g?.capacity || 20,
    daysOfWeek: s?.daysOfWeek?.length ? [...s.daysOfWeek] : ['Пн', 'Ср'],
    startTime: s?.startTime || '17:00',
    endTime: s?.endTime || '18:30',
    description: club.description,
    programBasic: ''
  })
  showClubModal.value = true
}

async function saveClub() {
  clubError.value = ''
  try {
    if (editingClubId.value) {
      await $fetch(`/api/organizer/clubs/${editingClubId.value}`, {
        method: 'PATCH',
        body: { ...clubForm }
      })
    } else {
      await $fetch('/api/organizer/clubs', {
        method: 'POST',
        body: { ...clubForm, lat: null, lng: null }
      })
    }
    showClubModal.value = false
    editingClubId.value = null
    await Promise.all([loadCabinetData(), location.fetchCities()])
  } catch (err: any) {
    clubError.value = err?.data?.statusMessage || 'Не удалось сохранить кружок'
  }
}

async function deleteClub(id: number) {
  await $fetch(`/api/organizer/clubs/${id}`, { method: 'DELETE' })
  await Promise.all([loadCabinetData(), location.fetchCities()])
}
</script>

<style scoped>
.cabinet-grid {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.cab-sidebar {
  padding: 16px;
}

.user-summary {
  padding-bottom: 14px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--kc-divider);
}

.user-role {
  font-size: 11px;
  font-weight: 600;
  color: var(--kc-accent);
  text-transform: uppercase;
}

.user-name {
  font-size: 15px;
  font-weight: 600;
  margin-top: 3px;
}

.user-email {
  font-size: 12px;
  color: var(--kc-muted);
}

.cab-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cab-nav-btn {
  width: 100%;
  border: none;
  background: transparent;
  padding: 10px 12px;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: var(--kc-text);
  cursor: pointer;
}

.cab-nav-btn.active {
  background: var(--kc-primary-soft);
  color: var(--kc-primary);
  font-weight: 600;
}

.nav-count {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 10px;
  background: var(--kc-white);
  color: var(--kc-primary);
}

.tab-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tab-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.tab-head h2 {
  margin: 0;
  font-size: 20px;
}

.cards-col {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.enr-card, .child-card, .notif-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notif-card.unread {
  background: var(--kc-primary-soft);
}

.enr-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  flex-wrap: wrap;
}

.enr-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.enr-title {
  font-size: 16px;
  font-weight: 600;
}

.enr-title:hover {
  color: var(--kc-primary);
}

.enr-sub {
  font-size: 12px;
  color: var(--kc-muted);
  margin-top: 3px;
}

.enr-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--kc-muted);
}

.reject-reason {
  color: var(--kc-error);
  font-weight: 500;
}

.enr-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.reject-inline {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  margin-top: 6px;
}

.reject-inline .kc-input {
  flex: 1;
  min-width: 200px;
}

.child-interests {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--kc-divider);
}

.chips-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.notif-body {
  margin: 0;
  font-size: 13px;
  color: var(--kc-muted);
}

.empty-card {
  padding: 36px 24px;
  text-align: center;
}

.empty-card p {
  color: var(--kc-muted);
  margin: 8px 0 16px;
}

.club-modal {
  max-width: 600px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.modal-head h3 {
  margin: 0;
  font-size: 18px;
}

.close-btn {
  border: none;
  background: none;
  font-size: 18px;
  cursor: pointer;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.check-row {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  font-size: 13px;
}

.check-row input {
  accent-color: var(--kc-primary);
}

@media (max-width: 860px) {
  .cabinet-grid {
    grid-template-columns: 1fr;
  }
  .cab-nav {
    flex-direction: row;
    overflow-x: auto;
  }
  .cab-nav-btn {
    width: auto;
    white-space: nowrap;
  }
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>