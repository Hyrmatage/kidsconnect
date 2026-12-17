<template>
  <header class="kc-header-wrap">
    <div class="kc-header kc-container">
      <NuxtLink to="/" class="kc-brand">
        <span class="kc-logo">KC</span>
        <span class="kc-brand-name">KidsConnect</span> 
      </NuxtLink>

      <nav class="kc-nav">
        <NuxtLink to="/" class="kc-nav-link" :class="{ active: route.path === '/' }">Каталог</NuxtLink>
        <NuxtLink to="/map" class="kc-nav-link" :class="{ active: route.path === '/map' }">Карта</NuxtLink>
        <NuxtLink to="/recommendations" class="kc-nav-link" :class="{ active: route.path === '/recommendations' }">
          Рекомендации
        </NuxtLink>
      <NuxtLink to="/kids" class="kc-nav-link">Ребёнку</NuxtLink>
      </nav>

      <div class="kc-header-actions">
        <!-- Выбор города и геолокация -->
        <div class="kc-city-wrap">
          <button type="button" class="kc-city-btn" @click="toggleCityMenu">
            <span><AppIcon name="map-pin" :size="15" /> {{ location.cityLabel }}</span>
            <span class="caret">▾</span>
          </button>

          <div v-if="cityOpen" class="kc-city-popover">
            <div class="kc-popover-head">
              <strong>Ваш город</strong>
              <button type="button" class="kc-close-sm" @click="cityOpen = false">✕</button>
            </div>

            <button
              type="button"
              class="kc-btn kc-btn-primary kc-geo-btn"
              :disabled="location.detecting"
              @click="onDetectLocation"
            >
              {{ location.detecting ? 'Определяем...' : '<AppIcon name="target" :size="15" /> Определить моё местоположение' }}
            </button>

            <div v-if="location.geoError" class="kc-geo-err">{{ location.geoError }}</div>

            <form class="kc-city-search" @submit.prevent="applyCustomCity">
              <input
                v-model="customCity"
                class="kc-input"
                placeholder="Ввести другой город..."
              />
              <button type="submit" class="kc-btn kc-btn-secondary">Найти</button>
            </form>

            <div class="kc-city-list">
              <button
                type="button"
                class="kc-city-item"
                :class="{ active: location.city === '' }"
                @click="chooseCity('')"
              >
                <span>Все города</span>
                <span class="kc-city-cnt">{{ totalClubsCount }}</span>
              </button>

              <button
                v-for="c in location.cities"
                :key="c.name"
                type="button"
                class="kc-city-item"
                :class="{ active: location.city.toLowerCase() === c.name.toLowerCase() }"
                @click="chooseCity(c.name)"
              >
                <span>{{ c.name }}</span>
                <span class="kc-city-cnt">{{ c.count }}</span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="auth.isLoggedIn" class="kc-notif-wrap">
          <button type="button" class="kc-icon-btn" @click="toggleNotif" title="Уведомления">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span v-if="auth.unreadNotifications > 0" class="kc-notif-dot">
              {{ auth.unreadNotifications > 9 ? '9+' : auth.unreadNotifications }}
            </span>
          </button>

          <div v-if="notifOpen" class="kc-notif-popover">
            <div class="kc-popover-head">
              <strong>Уведомления</strong>
              <button
                v-if="auth.unreadNotifications > 0"
                type="button"
                class="kc-link-btn"
                @click="auth.markAllNotificationsRead()"
              >
                Прочитать все
              </button>
            </div>
            <div v-if="!auth.notifications.length" class="kc-notif-empty">Новых уведомлений нет</div>
            <div v-else class="kc-notif-list">
              <div
                v-for="item in auth.notifications"
                :key="item.id"
                class="kc-notif-item"
                :class="{ unread: !item.isRead }"
                @click="openNotification(item)"
              >
                <div class="kc-notif-title">{{ item.title }}</div>
                <div class="kc-notif-msg">{{ item.message }}</div>
                <div class="kc-notif-time">{{ formatDate(item.createdAt) }}</div>
              </div>
            </div>
          </div>
        </div>

        <template v-if="auth.isLoggedIn">
          <NuxtLink to="/cabinet" class="kc-user-btn">{{ shortName }}</NuxtLink>
          <button type="button" class="kc-icon-btn" @click="onLogout" title="Выйти">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </template>
        <NuxtLink v-else to="/login" class="kc-user-btn">Войти</NuxtLink>

        <button type="button" class="kc-burger" @click="mobileMenu = !mobileMenu" aria-label="Меню">☰</button>
      </div>
    </div>

    <div v-if="mobileMenu" class="kc-mobile-nav">
      <button type="button" class="kc-mobile-geo" @click="onDetectLocation">
        <AppIcon name="target" :size="15" /> {{ location.detecting ? 'Определяем город...' : `Мой город: ${location.cityLabel} (определить)` }}
      </button>
      <NuxtLink to="/" class="kc-mobile-link" @click="mobileMenu = false">Каталог кружков</NuxtLink>
      <NuxtLink to="/map" class="kc-mobile-link" @click="mobileMenu = false">Яндекс.Карта кружков</NuxtLink>
      <NuxtLink to="/recommendations" class="kc-mobile-link" @click="mobileMenu = false">Персональные рекомендации</NuxtLink>
      <NuxtLink to="/kids" class="kc-mobile-link" @click="mobileMenu = false">Ребёнку</NuxtLink>
      <NuxtLink to="/admin" class="kc-mobile-link" @click="mobileMenu = false">Админ / Отчёты</NuxtLink>
      <NuxtLink v-if="auth.isLoggedIn" to="/cabinet" class="kc-mobile-link" @click="mobileMenu = false">Личный кабинет</NuxtLink>
      <NuxtLink v-else to="/login" class="kc-mobile-link" @click="mobileMenu = false">Войти / Регистрация</NuxtLink>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { NotificationItem } from '~/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const location = useLocationStore()

const notifOpen = ref(false)
const cityOpen = ref(false)
const mobileMenu = ref(false)
const customCity = ref('')

const totalClubsCount = computed(() =>
  location.cities.reduce((sum, c) => sum + c.count, 0)
)

const shortName = computed(() => {
  const full = auth.user?.fullName || ''
  const parts = full.split(' ')
  return parts[0] && parts[1] ? `${parts[1]} ${parts[0][0]}.` : full || 'Кабинет'
})

function toggleCityMenu() {
  cityOpen.value = !cityOpen.value
  notifOpen.value = false
  if (cityOpen.value && !location.cities.length) {
    location.fetchCities()
  }
}

function chooseCity(name: string) {
  location.setCity(name)
  cityOpen.value = false
  mobileMenu.value = false
}

async function applyCustomCity() {
  const val = customCity.value.trim()
  if (!val) return
  try {
    const geo = await $fetch<{ city: string }>('/api/geo/geocode', { query: { address: val } })
    location.setCity(geo.city || val)
  } catch {
    location.setCity(val)
  }
  customCity.value = ''
  cityOpen.value = false
}

async function onDetectLocation() {
  const ok = await location.detectLocation()
  if (ok) {
    cityOpen.value = false
    mobileMenu.value = false
  }
}

async function toggleNotif() {
  notifOpen.value = !notifOpen.value
  cityOpen.value = false
  if (notifOpen.value) {
    await auth.fetchNotifications()
  }
}

async function openNotification(item: NotificationItem) {
  if (!item.isRead) {
    await auth.markNotificationRead(item.id)
  }
  notifOpen.value = false
  if (item.linkUrl) {
    await router.push(item.linkUrl)
  }
}

async function onLogout() {
  notifOpen.value = false
  cityOpen.value = false
  mobileMenu.value = false
  await auth.logout()
  await router.push('/')
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

watch(() => route.fullPath, () => {
  notifOpen.value = false
  cityOpen.value = false
  mobileMenu.value = false
})
</script>

<style scoped>
.kc-header-wrap { margin-bottom: 22px; }
.kc-header {
  background: var(--kc-primary);
  color: var(--kc-white);
  border-radius: 12px;
  min-height: 64px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: relative;
}
.kc-brand { display: flex; align-items: center; gap: 12px; }
.kc-logo {
  width: 36px; height: 36px; border-radius: 8px;
  background: var(--kc-white); color: var(--kc-primary);
  font-weight: 700; font-size: 14px;
  display: inline-flex; align-items: center; justify-content: center;
}
.kc-brand-name { font-size: 18px; font-weight: 700; }
.kc-nav { display: flex; align-items: center; gap: 26px; }
.kc-nav-link {
  font-size: 14px; font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  padding: 6px 2px; border-bottom: 2px solid transparent;
}
.kc-nav-link:hover, .kc-nav-link.active {
  color: var(--kc-white);
  border-bottom-color: var(--kc-slot);
}
.kc-header-actions { display: flex; align-items: center; gap: 10px; }

.kc-city-wrap, .kc-notif-wrap { position: relative; }
.kc-city-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 12px; border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.12);
  color: var(--kc-white); font-size: 12px; font-weight: 500; cursor: pointer;
}
.kc-city-btn:hover { background: rgba(255, 255, 255, 0.22); }
.caret { opacity: 0.8; }

.kc-city-popover, .kc-notif-popover {
  position: absolute; top: 46px; right: 0;
  width: 330px; max-height: 460px; overflow-y: auto;
  background: var(--kc-white); color: var(--kc-text);
  border-radius: 10px; border: 1px solid var(--kc-border);
  box-shadow: var(--kc-shadow-lg); padding: 14px; z-index: 300;
}
.kc-popover-head {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;
}
.kc-close-sm { border: none; background: none; color: var(--kc-muted); cursor: pointer; font-size: 15px; }
.kc-geo-btn { width: 100%; margin-bottom: 10px; }
.kc-geo-err {
  margin-bottom: 10px; padding: 8px 10px; border-radius: 6px;
  background: var(--kc-error-bg); color: var(--kc-error); font-size: 12px;
}
.kc-city-search { display: flex; gap: 6px; margin-bottom: 10px; }
.kc-city-list { display: flex; flex-direction: column; gap: 4px; }
.kc-city-item {
  width: 100%; border: none; background: transparent;
  padding: 8px 10px; border-radius: 6px; cursor: pointer;
  display: flex; justify-content: space-between; align-items: center;
  font-size: 13px; color: var(--kc-text);
}
.kc-city-item:hover { background: var(--kc-subtle); }
.kc-city-item.active { background: var(--kc-primary-soft); color: var(--kc-primary); font-weight: 600; }
.kc-city-cnt { font-size: 12px; color: var(--kc-accent); font-weight: 600; }

.kc-icon-btn {
  position: relative; width: 36px; height: 36px; border-radius: 8px;
  border: none; background: rgba(255, 255, 255, 0.14); color: var(--kc-white);
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
}
.kc-icon-btn:hover { background: rgba(255, 255, 255, 0.24); }
.kc-notif-dot {
  position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px;
  padding: 0 4px; border-radius: 9px; background: var(--kc-accent); color: var(--kc-white);
  font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
}
.kc-link-btn { border: none; background: none; color: var(--kc-primary); font-size: 12px; font-weight: 600; cursor: pointer; }
.kc-notif-empty { padding: 20px 8px; text-align: center; color: var(--kc-muted); font-size: 13px; }
.kc-notif-list { display: flex; flex-direction: column; gap: 8px; }
.kc-notif-item { padding: 10px 12px; border-radius: 6px; background: var(--kc-subtle); cursor: pointer; }
.kc-notif-item.unread { background: var(--kc-primary-soft); }
.kc-notif-title { font-size: 13px; font-weight: 600; margin-bottom: 3px; }
.kc-notif-msg { font-size: 12px; color: var(--kc-muted); margin-bottom: 4px; }
.kc-notif-time { font-size: 11px; color: var(--kc-accent); }
.kc-user-btn {
  padding: 8px 14px; border-radius: 8px; background: rgba(255, 255, 255, 0.16);
  color: var(--kc-white); font-size: 13px; font-weight: 500;
}
.kc-user-btn:hover { background: rgba(255, 255, 255, 0.26); }
.kc-burger {
  display: none; border: none; background: rgba(255, 255, 255, 0.16); color: var(--kc-white);
  width: 36px; height: 36px; border-radius: 8px; font-size: 18px; cursor: pointer;
}
.kc-mobile-nav { display: none; }

@media (max-width: 860px) {
  .kc-nav { display: none; }
  .kc-burger { display: inline-flex; align-items: center; justify-content: center; }
  .kc-mobile-nav {
    display: flex; flex-direction: column; background: var(--kc-white);
    border-bottom: 1px solid var(--kc-border); padding: 10px 16px 12px;
  }
  .kc-mobile-geo {
    border: 1px solid var(--kc-primary); background: var(--kc-primary-soft); color: var(--kc-primary);
    border-radius: 6px; padding: 9px 12px; font-size: 13px; font-weight: 600;
    margin-bottom: 8px; cursor: pointer; text-align: left;
  }
  .kc-mobile-link { padding: 10px 4px; font-weight: 500; border-bottom: 1px solid var(--kc-divider); }
  .kc-mobile-link:last-child { border-bottom: none; }
}
@media (max-width: 640px) {
  .kc-header-wrap { margin-bottom: 14px; }
  .kc-header { border-radius: 0; padding: 0 12px; min-height: 56px; }
  .kc-city-btn { padding: 6px 8px; font-size: 11px; }
  .kc-city-popover, .kc-notif-popover { width: calc(100vw - 24px); right: -50px; }
}
</style>