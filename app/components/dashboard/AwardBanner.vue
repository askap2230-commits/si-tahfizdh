<script setup lang="ts">
// High-contrast Best Student recognition banner | Banner penghargaan Santri Terbaik kontras tinggi
const store = useSerambiStore()
const { t } = useI18n()
</script>

<template>
  <div
    v-if="store.awardStudent.value"
    class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#00d16a] bg-[#001222] text-white px-5 py-4 rounded-[6px]"
  >
    <div class="flex items-center gap-3.5">
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-[#00d16a] text-[#001222]">
        <UIcon name="i-lucide-trophy" class="h-5 w-5" />
      </div>
      <div>
        <div class="mono-eyebrow text-[#00d16a]">{{ t('dashboard.awardTitle') }}</div>
        <div class="text-base font-bold">{{ store.awardStudent.value.name }}</div>
      </div>
    </div>
    <p class="text-xs sm:text-sm text-white/70">
      {{ t('dashboard.awardSubtitle') }}
    </p>
  </div>
</template>
