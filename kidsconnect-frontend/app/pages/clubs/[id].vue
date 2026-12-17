<template>
  <div class="kc-container">
    <div class="detail-nav">
      <button type="button" class="kc-btn kc-btn-secondary" @click="goBack">← Назад</button>
      <NuxtLink :to="`/map?clubId=${club?.id || ''}`" class="kc-btn kc-btn-secondary">На карте <AppIcon name="map-pin" :size="15" /></NuxtLink>
    </div>

    <div v-if="pending" class="kc-card block-pad">Загрузка информации о кружке...</div>
    <div v-else-if="!club" class="kc-card block-pad">Кружок не найден.</div>

    <div v-else class="detail-stack">
      <h1 class="detail-title">{{ club.title }}</h1>

      <!-- Шапка карточки -->
      <section class="kc-card block-pad hero-card">
        <div class="hero-photo">
          <img v-if="club.imageUrl" :src="club.imageUrl" :alt="club.title" />
          <div v-else class="hero-photo-stub">
            <strong>{{ club.category?.name }}</strong>
            <span>#{{ club.hashtag }}</span>
          </div>
        </div>

        <div class="hero-info">
          <div class="hero-top">
            <div class="hero-badges">
              <span class="kc-badge kc-badge-outline">
                {{ club.enrollmentOpen ? 'Набор открыт (онлайн-запись)' : 'Справочная карточка • запись в организации' }}
              </span>
              <span v-if="club.firstFree" class="kc-badge kc-badge-outline">Первое бесплатно</span>
            </div>
            <span class="kc-badge kc-badge-price">{{ priceLabel }}</span>
          </div>

          <div class="hero-meta">
            <div><AppIcon name="user" :size="15" /> {{ club.ageMin }}–{{ club.ageMax }} лет ({{ genderLabel }})</div>
            <div><AppIcon name="map" :size="15" /> {{ club.address }}</div>
            <div><AppIcon name="map-pin" :size="15" /> {{ club.venueName }}</div>
            <div v-if="club.contactPhone || club.contactEmail">
              📞 {{ club.contactPhone || '' }} {{ club.contactEmail ? `• ${club.contactEmail}` : '' }}
            </div>
          </div>

          <div class="hero-footer">
            <div class="rating-summary">
              <span v-if="club.avgRating"><AppIcon name="star" :size="15" :filled="true" /> <strong>{{ club.avgRating }}</strong> ({{ club.reviewsCount }} отз.)</span>
              <span v-else class="muted">Пока нет отзывов</span>
            </div>

            <div class="hero-cta">
              <button
                v-if="auth.isLoggedIn"
                type="button"
                class="kc-btn kc-btn-secondary"
                @click="toggleFavorite"
              >
                <AppIcon name="heart" :size="15" /> {{ isFavorite ?'♥ В избранном':'В избранное' }}
              </button>
              <button
  type="button"
  class="kc-btn kc-btn-primary"
  :disabled="!club.enrollmentOpen"
  @click="enrollOpen = true"
>
  {{ club.enrollmentOpen ? 'Записаться' : 'Запись в организации' }}
</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Группы и расписание -->
      <section class="kc-card block-pad">
        <div class="groups-schedule">
          <div v-for="group in club.groups" :key="group.id" class="gs-row">
            <div class="gs-col">
              <h3 class="block-heading">ГРУППЫ</h3>
              <div class="group-title">{{ group.title }}</div>
              <div class="group-meta">🎓 {{ group.coachName }}</div>
              <div class="group-meta"><AppIcon name="users" :size="15" /> {{ group.enrolledCount }} из {{ group.capacity }} мест занято</div>
              <div class="group-meta">🗓 {{ group.durationMonths }} месяцев</div>
            </div>

            <div class="gs-col">
              <h3 class="block-heading">РАСПИСАНИЕ ЗАНЯТИЙ</h3>
              <div v-for="sched in group.schedules" :key="sched.id" class="sched-row">
                <span class="sched-days"><AppIcon name="clock" :size="15" /> {{ sched.daysOfWeek.join(', ') }}</span>
                <span class="kc-badge kc-badge-slot">{{ sched.startTime }} - {{ sched.endTime }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Описание -->
      <section class="kc-card block-pad">
        <h3 class="block-heading">ОПИСАНИЕ</h3>
        <p class="desc-text">{{ club.description }}</p>
      </section>

      <!-- Содержание программы (аккордеон) -->
      <section v-if="club.programLevels?.length" class="kc-card block-pad">
        <h3 class="block-heading">СОДЕРЖАНИЕ ПРОГРАММЫ</h3>
        <div class="accordion">
          <div v-for="lvl in club.programLevels" :key="lvl.id" class="acc-item">
            <button type="button" class="acc-head" @click="toggleLevel(lvl.id)">
              <span>{{ lvl.levelTitle }}</span>
              <span>{{ openLevels.has(lvl.id) ? '⌃' : '⌄' }}</span>
            </button>
            <pre v-if="openLevels.has(lvl.id)" class="acc-body">{{ lvl.contentText }}</pre>
          </div>
        </div>
      </section>

      <!-- Отзывы -->
      <section class="kc-card block-pad">
        <div class="reviews-head">
          <h3 class="block-heading" style="margin: 0">
            ОТЗЫВЫ РОДИТЕЛЕЙ
            <span v-if="club.avgRating" class="rev-score"><AppIcon name="star" :size="15" :filled="true" /> {{ club.avgRating }} ({{ club.reviewsCount }})</span>
          </h3>
          <button
            v-if="auth.isLoggedIn"
            type="button"
            class="kc-btn kc-btn-secondary"
            @click="showReviewForm = !showReviewForm"
          >
            {{ showReviewForm ? 'Скрыть форму' : 'Оставить отзыв' }}
          </button>
        </div>

        <form v-if="showReviewForm && auth.isLoggedIn" class="review-form" @submit.prevent="submitReview">
          <div class="stars-row">
            <span class="kc-label">Оценка:</span>
            <button
              v-for="s in 5"
              :key="s"
              type="button"
              class="star-btn"
              :class="{ active: s <= reviewRating }"
              @click="reviewRating = s"
            >
              <AppIcon name="star" :size="15" :filled="true" />
            </button>
          </div>
          <textarea v-model="reviewText" class="kc-textarea" placeholder="Поделитесь впечатлениями о педагоге и занятиях..." required />
          <div v-if="reviewError" class="kc-alert-error">{{ reviewError }}</div>
          <button type="submit" class="kc-btn kc-btn-primary" :disabled="reviewSaving">
            {{ reviewSaving ? 'Сохраняем...' : 'Опубликовать отзыв' }}
          </button>
        </form>

        <div v-if="!club.reviews?.length" class="muted" style="margin-top: 12px">
          Отзывов пока нет — вы можете стать первым.
        </div>

        <div v-else class="reviews-list">
          <div v-for="rev in club.reviews" :key="rev.id" class="review-item">
            <div class="review-meta">
              <strong>{{ rev.user.fullName }}</strong>
              <span class="stars-display"><span class="kc-rating-stars"><AppIcon v-for="n in 5" :key="n" name="star" :size="15" :filled="n <= Math.round(Number(rev.rating) || 0)" /></span>{{ '☆'.repeat(5 - rev.rating) }}</span>
              <span class="muted">{{ new Date(rev.createdAt).toLocaleDateString('ru-RU') }}</span>
            </div>
            <p class="review-text">{{ rev.text }}</p>
          </div>
        </div>
      </section>
    </div>

    <!-- Закреплённая кнопка записи на мобильных -->
    <div v-if="club" class="mobile-sticky-bar">
      <span class="kc-badge kc-badge-price">{{ priceLabel }}</span>
      <button type="button" class="kc-btn kc-btn-primary" @click="enrollOpen = true">Записаться</button>
    </div>

    <EnrollModal
      v-if="enrollOpen && club"
      :club="club"
      @close="enrollOpen = false"
      @enrolled="refresh()"
    />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const { data, pending, refresh } = await useFetch<{ club: any }>(`/api/clubs/${route.params.id}`)
const club = computed(() => data.value?.club || null)

const isFavorite = ref(false)
const openLevels = ref<Set<number>>(new Set())
const enrollOpen = ref(false)
const showReviewForm = ref(false)
const reviewRating = ref(5)
const reviewText = ref('')
const reviewError = ref('')
const reviewSaving = ref(false)

watch(club, (c) => {
  if (!c) return
  isFavorite.value = Boolean(c.isFavorite)
  if (c.programLevels?.[0] && openLevels.value.size === 0) {
    openLevels.value.add(c.programLevels[0].id)
  }
}, { immediate: true })

const priceLabel = computed(() => {
  if (!club.value) return ''
  if (club.value.isFree) return 'Бесплатно'
  const unit = club.value.priceUnit ? ` / ${club.value.priceUnit}` : ''
  return `${club.value.priceAmount} руб.${unit}`
})

const genderLabel = computed(() => {
  if (club.value?.genderAllowed === 'MALE') return 'для мальчиков'
  if (club.value?.genderAllowed === 'FEMALE') return 'для девочек'
  return 'для мальчиков и девочек'
})

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

function toggleLevel(id: number) {
  const next = new Set(openLevels.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  openLevels.value = next
}

async function toggleFavorite() {
  if (!club.value) return
  const res = await $fetch<{ isFavorite: boolean }>('/api/favorites/toggle', {
    method: 'POST',
    body: { clubId: club.value.id }
  })
  isFavorite.value = res.isFavorite
}

async function submitReview() {
  if (!club.value) return
  reviewError.value = ''
  reviewSaving.value = true
  try {
    await $fetch(`/api/clubs/${club.value.id}/reviews`, {
      method: 'POST',
      body: { rating: reviewRating.value, text: reviewText.value }
    })
    reviewText.value = ''
    showReviewForm.value = false
    await refresh()
  } catch (err: any) {
    reviewError.value = err?.data?.statusMessage || 'Не удалось сохранить отзыв'
  } finally {
    reviewSaving.value = false
  }
}
</script>

<style scoped>
.detail-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.detail-title {
  margin: 0 0 14px;
  font-size: 24px;
  font-weight: 600;
}

.detail-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.block-pad {
  padding: 22px 24px;
}

.block-heading {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
  color: var(--kc-primary);
  letter-spacing: 0.4px;
}

.hero-card {
  display: flex;
  gap: 24px;
}

.hero-photo {
  width: 220px;
  min-width: 220px;
  height: 185px;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(135deg, #6E2130 0%, #A94456 100%);
  color: var(--kc-white);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-photo-stub {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 16px;
  gap: 6px;
}

.hero-photo-stub span {
  font-size: 12px;
  opacity: 0.85;
}

.hero-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

.hero-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.hero-badges {
  display: flex;
  gap: 8px;
}

.hero-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--kc-muted);
}

.hero-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-top: 8px;
  flex-wrap: wrap;
}

.hero-cta {
  display: flex;
  gap: 10px;
}

.gs-row {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 32px;
}

.group-title {
  font-weight: 600;
  margin-bottom: 8px;
}

.group-meta {
  font-size: 13px;
  color: var(--kc-muted);
  margin-bottom: 5px;
}

.sched-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.sched-days {
  font-size: 13px;
  font-weight: 500;
}

.desc-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
}

.accordion {
  display: flex;
  flex-direction: column;
}

.acc-item {
  border-bottom: 1px solid var(--kc-divider);
}

.acc-item:last-child {
  border-bottom: none;
}

.acc-head {
  width: 100%;
  border: none;
  background: none;
  padding: 12px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--kc-primary);
  cursor: pointer;
}

.acc-body {
  margin: 0 0 14px;
  font-family: inherit;
  white-space: pre-wrap;
  font-size: 13px;
  color: var(--kc-muted);
  line-height: 1.6;
}

.reviews-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.rev-score {
  color: var(--kc-text);
  margin-left: 8px;
}

.review-form {
  margin-top: 16px;
  padding: 16px;
  background: var(--kc-subtle);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stars-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.star-btn {
  border: none;
  background: none;
  font-size: 22px;
  color: #CCCCCC;
  cursor: pointer;
  padding: 0 2px;
}

.star-btn.active {
  color: var(--kc-star);
}

.reviews-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.review-item {
  border-top: 1px solid var(--kc-divider);
  padding-top: 14px;
}

.review-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  margin-bottom: 6px;
  flex-wrap: wrap;
}

.stars-display {
  color: var(--kc-star);
  letter-spacing: 1px;
}

.review-text {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
}

.muted {
  color: var(--kc-muted);
  font-size: 13px;
}

.mobile-sticky-bar {
  display: none;
}

@media (max-width: 780px) {
  .hero-card {
    flex-direction: column;
  }
  .hero-photo {
    width: 100%;
    height: 170px;
  }
  .gs-row {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .mobile-sticky-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--kc-white);
    border-top: 1px solid var(--kc-border);
    padding: 12px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 150;
  }
}
</style>