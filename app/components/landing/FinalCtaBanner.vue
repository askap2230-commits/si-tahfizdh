<script setup lang="ts">
// Full-width #00D16A closing CTA banner inspired by Adyen.com
// Banner CTA penutup hijau penuh #00D16A inspirasi Adyen.com
import type { UserRole } from '~/types/serambi'

const emit = defineEmits<{ openAuth: [role?: UserRole] }>()
const { t } = useI18n()
</script>

<template>
  <section class="bg-[#00d16a] text-[#001222] py-20 sm:py-24">
    <div class="mx-auto max-w-[920px] px-4 sm:px-6 text-center">
      <h2 class="text-3xl sm:text-4xl lg:text-[48px] font-bold tracking-[-0.03em] leading-[1.1]">
        {{ t('cta.title') }}
      </h2>
      <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-[6px] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#001222] hover:bg-[#f6f5f4] transition-colors cursor-pointer"
          @click="emit('openAuth', 'student')"
        >
          {{ t('cta.button') }}
          <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
        </button>
      </div>
    </div>
  </section>
</template>
