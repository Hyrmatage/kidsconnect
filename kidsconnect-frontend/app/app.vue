<template>
  <div class="kc-page">
    <AppHeader />
    <main>
      <NuxtPage />
    </main>
  </div>
  <MobileBottomNav />
</template>

<script setup lang="ts">
const auth = useAuthStore()
const location = useLocationStore()

await useAsyncData('app-init', async () => {
  await Promise.all([auth.fetchMe(), location.fetchCities()])
  return true
})

onMounted(() => {
  location.initFromStorage()
})
</script>