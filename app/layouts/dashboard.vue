<script setup lang="ts">
// Authenticated dashboard layout for teachers and students | Layout dashboard terautentikasi untuk ustadz dan santri
const { t } = useI18n()
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#f6f5f4] text-[#001222]">
    <LayoutAppTopbar />
    <main class="flex-1 mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <slot />
    </main>
    <footer class="border-t border-[#e2e5e8] bg-white">
      <div class="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#52606d]">
        <span class="mono-eyebrow">{{ t('common.locationShort') }}</span>
        <span class="tabular">{{ t('meta.title') }}</span>
      </div>
    </footer>
  </div>
</template>
