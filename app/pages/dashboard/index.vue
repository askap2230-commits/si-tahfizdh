<script setup lang="ts">
// Role-based dashboard redirector | Pengarah dashboard berdasarkan peran aktif
definePageMeta({
  layout: 'dashboard',
})

const auth = useAuth()
const { t } = useI18n()

onMounted(async () => {
  auth.initSession()
  if (!auth.session.value) {
    await navigateTo('/login')
    return
  }
  await navigateTo(auth.session.value.role === 'teacher' ? '/dashboard/teacher' : '/dashboard/student')
})
</script>

<template>
  <div class="py-16 text-center text-sm text-[#52606d]">
    {{ t('common.redirecting') }}
  </div>
</template>
