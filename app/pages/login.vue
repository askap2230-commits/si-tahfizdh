<script setup lang="ts">
// Standalone sign-in page for direct bookmarks & mobile access
// Halaman masuk mandiri untuk bookmark langsung & akses mobile
definePageMeta({
  layout: false,
})

const { t } = useI18n()
</script>

<template>
  <div class="min-h-screen bg-[#f6f5f4] flex flex-col justify-between p-4 sm:p-6">
    <div class="mx-auto w-full max-w-[1200px] flex items-center justify-between py-2 gap-3">
      <NuxtLink to="/" class="flex items-center gap-2.5">
        <span class="inline-block h-3.5 w-3.5 rounded-[3px] bg-[#00d16a]" />
        <span class="text-[16px] font-bold tracking-[-0.02em] text-[#001222]">{{ t('common.brandName') }}</span>
      </NuxtLink>
      <div class="flex items-center gap-3">
        <UiLanguageSwitcher />
        <NuxtLink to="/" class="hidden sm:inline text-sm font-medium text-[#52606d] hover:text-[#001222]">
          ← {{ t('common.backHome') }}
        </NuxtLink>
      </div>
    </div>

    <div class="my-8">
      <AuthModal standalone />
    </div>

    <div class="text-center mono-eyebrow text-[#7b8794] py-2">
      {{ t('common.locationHero') }}
    </div>
  </div>
</template>
