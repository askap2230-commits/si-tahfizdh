<script setup lang="ts">
// Four hairline value cards without heavy shadows | Empat kartu nilai garis tipis tanpa bayangan berat
const { t } = useI18n()

const pillars = computed(() => [
  { code: '01', icon: 'i-lucide-book-open-check', title: t('values.p1Title'), description: t('values.p1Desc') },
  { code: '02', icon: 'i-lucide-line-chart', title: t('values.p2Title'), description: t('values.p2Desc') },
  { code: '03', icon: 'i-lucide-badge-check', title: t('values.p3Title'), description: t('values.p3Desc') },
  { code: '04', icon: 'i-lucide-shield-check', title: t('values.p4Title'), description: t('values.p4Desc') },
])
</script>

<template>
  <section id="program" class="bg-white py-20 sm:py-28">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
      <div class="max-w-[780px] mb-14 sm:mb-16">
        <p class="mono-eyebrow text-[#00a854] mb-4">{{ t('values.eyebrow') }}</p>
        <h2 class="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.15] text-[#001222]">
          {{ t('values.titleMain') }}
          <span class="text-[#7b8794]">{{ t('values.titleMuted') }}</span>
        </h2>
      </div>

      <div class="grid gap-px bg-[#e2e5e8] border border-[#e2e5e8] sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="pillar in pillars"
          :key="pillar.code"
          class="bg-white p-7 sm:p-8 flex flex-col justify-between transition-colors hover:bg-[#f6f5f4]"
        >
          <div>
            <div class="flex items-center justify-between mb-10">
              <UIcon :name="pillar.icon" class="h-6 w-6 text-[#001222]" />
              <span class="mono-eyebrow text-[#7b8794] tabular">{{ pillar.code }}</span>
            </div>
            <h3 class="text-lg font-bold tracking-[-0.015em] text-[#001222] mb-2.5">
              {{ pillar.title }}
            </h3>
            <p class="text-sm leading-relaxed text-[#52606d]">
              {{ pillar.description }}
            </p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
