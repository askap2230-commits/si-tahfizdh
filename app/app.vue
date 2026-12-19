<script setup lang="ts">
// Root app entry: initialize session, load database records, and sync <html lang>
// Titik masuk utama aplikasi: inisialisasi sesi, muat data database, dan sinkronisasi <html lang>
const { initSession } = useAuth()
const { loadData } = useSerambiStore()
const { locale, t } = useI18n()

useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
  },
  title: t('meta.title'),
}))

onMounted(async () => {
  initSession()
  await loadData()
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <UiToastContainer />
    <LazyChatbotAssistantWidget />
  </UApp>
</template>
