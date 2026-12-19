<script setup lang="ts">
// Backward-compatible redirect from legacy Indonesian route | Pengalihan kompatibel dari rute lama
definePageMeta({
  layout: false,
})

onMounted(async () => {
  await navigateTo('/dashboard/teacher', { replace: true })
})
</script>

<template>
  <div />
</template>
