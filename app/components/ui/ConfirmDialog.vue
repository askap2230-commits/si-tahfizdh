<script setup lang="ts">
// Reusable confirmation dialog replacing native browser confirm()
// Dialog konfirmasi reusable pengganti confirm() bawaan browser
defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const { t } = useI18n()
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#001222]/60 p-4"
    @click.self="emit('cancel')"
  >
    <div class="w-full max-w-[440px] rounded-[8px] border border-[#e2e5e8] bg-white p-6">
      <p class="mono-eyebrow text-[#52606d] mb-2">{{ t('common.confirm') }}</p>
      <h3 class="text-lg font-bold text-[#001222]">{{ title }}</h3>
      <p class="mt-2 text-sm leading-relaxed text-[#52606d]">{{ message }}</p>

      <div class="mt-6 flex items-center justify-end gap-2.5">
        <button type="button" class="btn-outline-light" @click="emit('cancel')">
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :class="danger ? 'btn-danger-outline !bg-[#dc2626] !text-white !border-[#dc2626] hover:!bg-[#b91c1c] !py-2.5 !px-4 !text-sm' : 'btn-brand'"
          @click="emit('confirm')"
        >
          {{ confirmLabel || t('common.yesDelete') }}
        </button>
      </div>
    </div>
  </div>
</template>
