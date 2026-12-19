<script setup lang="ts">
// Global toast notification renderer | Komponen penampil notifikasi toast global
const { toasts, dismissToast } = useAppToast()
const { t } = useI18n()
</script>

<template>
  <div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-[360px] w-[calc(100vw-2.5rem)] pointer-events-none">
    <div
      v-for="item in toasts"
      :key="item.id"
      class="pointer-events-auto flex items-start justify-between gap-3 rounded-[6px] border px-4 py-3 text-sm font-medium shadow-sm"
      :class="{
        'bg-[#001222] border-[#001222] text-white': item.variant === 'default',
        'bg-[#001222] border-[#00d16a] text-white': item.variant === 'success',
        'bg-[#fef2f2] border-[#dc2626] text-[#991b1b]': item.variant === 'danger',
      }"
    >
      <div class="flex items-center gap-2.5">
        <span
          class="h-2 w-2 shrink-0 rounded-[1px]"
          :class="item.variant === 'danger' ? 'bg-[#dc2626]' : 'bg-[#00d16a]'"
        />
        <span>{{ item.message }}</span>
      </div>
      <button
        type="button"
        class="text-current opacity-60 hover:opacity-100 cursor-pointer shrink-0"
        :aria-label="t('common.close')"
        @click="dismissToast(item.id)"
      >
        <UIcon name="i-lucide-x" class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
