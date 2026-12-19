<script setup lang="ts">
// Asymmetric #F6F5F4 bento grid for grading standards and key features
// Grid bento asimetris #F6F5F4 untuk standar penilaian dan fitur unggulan
const { t } = useI18n()

const tiles = computed(() => [
  { tag: t('bento.tagPredicate'), title: 'Mumtaz', range: t('bento.mumtazRange'), desc: t('bento.mumtazDesc') },
  { tag: t('bento.tagPredicate'), title: 'Jayyid jiddan', range: t('bento.jayyidJiddanRange'), desc: t('bento.jayyidJiddanDesc') },
  { tag: t('bento.tagPredicate'), title: 'Jayyid', range: t('bento.jayyidRange'), desc: t('bento.jayyidDesc') },
  { tag: t('bento.tagPredicate'), title: 'Maqbul', range: t('bento.maqbulRange'), desc: t('bento.maqbulDesc') },
  { tag: t('bento.tagDocument'), title: t('bento.cardTitle'), range: t('bento.cardRange'), desc: t('bento.cardDesc') },
  { tag: t('bento.tagReward'), title: t('bento.hofTitle'), range: t('bento.hofRange'), desc: t('bento.hofDesc') },
])
</script>

<template>
  <section class="bg-[#f6f5f4] py-20 sm:py-28">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
      <div class="grid gap-6 lg:grid-cols-12">
        <div class="lg:col-span-5 bg-[#001222] text-white p-8 sm:p-10 flex flex-col justify-between min-h-[360px]">
          <div>
            <span class="mono-eyebrow text-[#00d16a]">{{ t('bento.eyebrow') }}</span>
            <h2 class="mt-5 text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.15]">
              {{ t('bento.title') }}
            </h2>
          </div>
          <p class="mt-8 text-sm leading-relaxed text-white/70">
            {{ t('bento.desc') }}
          </p>
        </div>

        <div class="lg:col-span-7 grid sm:grid-cols-2 gap-4">
          <article
            v-for="tile in tiles"
            :key="tile.title"
            class="bg-white border border-[#e2e5e8] p-6 flex flex-col justify-between transition-colors hover:border-[#001222]"
          >
            <div>
              <div class="flex items-center justify-between mb-4">
                <span class="mono-eyebrow text-[#7b8794]">{{ tile.tag }}</span>
                <span class="mono-eyebrow text-[#00a854] tabular">{{ tile.range }}</span>
              </div>
              <h3 class="text-xl font-bold tracking-[-0.015em] text-[#001222] mb-2">
                {{ tile.title }}
              </h3>
              <p class="text-sm leading-relaxed text-[#52606d]">
                {{ tile.desc }}
              </p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
