<script setup lang="ts">
// Swiss-editorial ledger scale metrics inspired by Adyen.com
// Metrik skala gaya buku besar Swiss-editorial inspirasi Adyen.com
const store = useSerambiStore()
const config = useRuntimeConfig()
const { t } = useI18n()

const metrics = computed(() => [
  { label: t('metrics.validatedSurahs'), value: '114', widthClass: 'w-full' },
  { label: t('metrics.minScore'), value: String(config.public.minPassingScore || 75), widthClass: 'w-11/12' },
  { label: t('metrics.registeredStudents'), value: store.isLoaded.value ? String(store.students.value.length) : '–', widthClass: 'w-4/5' },
  { label: t('metrics.totalRecitations'), value: store.isLoaded.value ? String(store.recitations.value.length) : '–', widthClass: 'w-2/3' },
])
</script>

<template>
  <section id="metrics" class="bg-white py-20 sm:py-28">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
      <div class="mb-12">
        <p class="mono-eyebrow text-[#00a854] mb-3">{{ t('metrics.eyebrow') }}</p>
        <h2 class="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#001222]">
          {{ t('metrics.title') }}
        </h2>
      </div>

      <div class="divide-y divide-[#e2e5e8] border-y border-[#e2e5e8]">
        <div
          v-for="item in metrics"
          :key="item.label"
          class="py-7 sm:py-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div class="flex-1">
            <span class="mono-eyebrow text-[#52606d] block mb-3">{{ item.label }}</span>
            <div class="h-px bg-[#cbd2d9] hidden sm:block" :class="item.widthClass" />
          </div>
          <div class="text-5xl sm:text-6xl lg:text-[72px] font-bold tracking-[-0.04em] leading-none text-[#001222] tabular">
            {{ item.value }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
