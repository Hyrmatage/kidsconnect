<script setup lang="ts">
const route = useRoute()
const isActive = (p: string) => (p === '/' ? route.path === '/' : route.path.startsWith(p))
</script>

<template>
  <nav class="kc-mobile-bottom-nav" aria-label="Мобильная навигация">
    <NuxtLink to="/" :class="['mb-item', { active: isActive('/') }]">
      <AppIcon name="grid" :size="19" />
      <span>Каталог</span>
    </NuxtLink>
    <NuxtLink to="/map" :class="['mb-item', { active: isActive('/map') }]">
      <AppIcon name="map" :size="19" />
      <span>Карта</span>
    </NuxtLink>
    <NuxtLink to="/kids" :class="['mb-item', { active: isActive('/kids') }]">
      <AppIcon name="sparkles" :size="19" />
      <span>Ребёнку</span>
    </NuxtLink>
    <NuxtLink to="/cabinet" :class="['mb-item', { active: isActive('/cabinet') }]">
      <AppIcon name="user" :size="19" />
      <span>Кабинет</span>
    </NuxtLink>
  </nav>
</template>

<style>
.kc-mobile-bottom-nav {
  display: none;
}

@media (max-width: 768px) {
  body {
    padding-bottom: 68px !important;
  }

  .kc-mobile-bottom-nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1200;
    background: #ffffff;
    border-top: 1px solid #e5e7eb;
    box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
    padding: 6px 4px env(safe-area-inset-bottom, 6px);
  }

  .kc-mobile-bottom-nav .mb-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    text-decoration: none;
    color: #4b5563;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 2px;
  }

  .kc-mobile-bottom-nav .mb-item.active {
    color: #6b1d2f;
  }

  /* Адаптация кабинета родителя, карточки кружка, записи и таблиц под 375px–768px */
  main, .container, .kc-container, .cabinet-layout, .kc-cabinet-grid, .club-layout, .catalog-layout {
    max-width: 100% !important;
    padding-left: 12px !important;
    padding-right: 12px !important;
  }

  .cabinet-layout, .kc-cabinet-grid, .club-layout, .catalog-layout, .kc-grid-2 {
    display: flex !important;
    flex-direction: column !important;
    gap: 14px !important;
  }

  .cabinet-sidebar, aside {
    width: 100% !important;
    position: static !important;
  }

  table {
    display: block;
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
}
</style>