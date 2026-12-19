<script setup lang="ts">
// Full-bleed dark hero using static pre-optimized WebP asset & eager priority loading
// Hero gelap full-bleed memakai aset WebP statis teroptimasi dengan loading prioritas eager
import type { UserRole } from '~/types/serambi'

const emit = defineEmits<{ openAuth: [role?: UserRole] }>()
const { t } = useI18n()

const tickerItems = computed(() => [
  t('hero.ticker1'),
  t('hero.ticker2'),
  t('hero.ticker3'),
  t('hero.ticker4'),
  t('hero.ticker5'),
  t('hero.ticker6'),
])
</script>

<template>
  <section class="relative flex min-h-[92vh] flex-col justify-between overflow-hidden bg-[#001222] text-white">
    <img
      src="/images/serambi-hero.webp"
      :alt="t('hero.imageAlt')"
      width="1080"
      height="608"
      class="absolute inset-0 h-full w-full object-cover object-center opacity-40"
      loading="eager"
      fetchpriority="high"
      decoding="async"
    >
    <div class="absolute inset-0 bg-[#001222]/65" />

    <div class="h-[72px] shrink-0" />

    <div class="relative z-10 mx-auto max-w-[820px] px-4 sm:px-6 text-center py-16 sm:py-24">
      <div class="inline-flex items-center gap-2 rounded-[4px] border border-white/15 bg-[#001222]/60 px-3 py-1.5 mb-8">
        <span class="h-2 w-2 rounded-[1px] bg-[#00d16a]" />
        <span class="mono-eyebrow text-white/90">{{ t('common.locationHero') }}</span>
      </div>

      <p class="font-[var(--font-arabic)] text-2xl sm:text-3xl text-[#00d16a] mb-4 leading-relaxed">
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </p>

      <h1 class="text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-[-0.03em] leading-[1.08] text-white">
        {{ t('hero.title') }}
      </h1>

      <p class="mt-6 mx-auto max-w-[560px] text-base sm:text-lg leading-relaxed text-white/75">
        {{ t('hero.subtitle') }}
      </p>

      <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          class="btn-brand !px-6 !py-3.5 !text-[15px]"
          @click="emit('openAuth', 'student')"
        >
          <span>{{ t('hero.ctaPrimary') }}</span>
          <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-[6px] border border-white/25 px-5 py-3.5 text-[15px] font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
          @click="emit('openAuth', 'teacher')"
        >
          {{ t('hero.ctaSecondary') }}
        </button>
      </div>
    </div>

    <!-- Bottom ticker marquee | Strip marquee bawah ala Adyen -->
    <div class="relative z-10 border-t border-white/10 bg-[#001222]/75 py-4 overflow-hidden">
      <div class="marquee-track items-center gap-10">
        <div
          v-for="(item, idx) in [...tickerItems, ...tickerItems]"
          :key="idx"
          class="flex items-center gap-10 shrink-0"
        >
          <span class="mono-eyebrow text-white/65 whitespace-nowrap">{{ item }}</span>
          <span class="h-1.5 w-1.5 rounded-[1px] bg-[#00d16a]" />
        </div>
      </div>
    </div>
  </section>
</template>
