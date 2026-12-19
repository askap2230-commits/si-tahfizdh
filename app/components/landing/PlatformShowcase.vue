<script setup lang="ts">
// Dark midnight workflow showcase with lightweight SVG/CSS diagram | Showcase alur gelap dengan diagram ringan
const { t } = useI18n()
const config = useRuntimeConfig()
const activeStep = ref(0)

const steps = computed(() => [
  {
    code: '01',
    label: t('workflow.step1Label'),
    title: t('workflow.step1Title'),
    detail: t('workflow.step1Detail'),
    bullets: [t('workflow.step1B1'), t('workflow.step1B2'), t('workflow.step1B3')],
  },
  {
    code: '02',
    label: t('workflow.step2Label'),
    title: t('workflow.step2Title'),
    detail: t('workflow.step2Detail'),
    bullets: [t('workflow.step2B1'), t('workflow.step2B2'), t('workflow.step2B3')],
  },
])
</script>

<template>
  <section id="workflow" class="bg-[#001222] text-white py-20 sm:py-28">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
      <div class="max-w-[720px] mb-14">
        <p class="mono-eyebrow text-[#00d16a] mb-4">{{ t('workflow.eyebrow') }}</p>
        <h2 class="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.15]">
          {{ t('workflow.titleMain') }}
          <span class="text-white/45">{{ t('workflow.titleMuted') }}</span>
        </h2>
      </div>

      <div class="grid gap-10 lg:grid-cols-12 items-start">
        <div class="lg:col-span-6 border border-white/12 bg-[#061c30] p-6 sm:p-10">
          <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <span class="mono-eyebrow text-white/60">{{ t('workflow.diagramHeader') }}</span>
            <span class="mono-eyebrow text-[#00d16a]">{{ t('workflow.diagramStatus') }}</span>
          </div>

          <div class="space-y-4">
            <div class="flex items-center justify-between border border-white/12 bg-[#001222] px-4 py-3.5">
              <span class="mono-eyebrow text-white/80">{{ t('workflow.nodeInput') }}</span>
              <span class="mono-eyebrow text-[#00d16a]">{{ t('workflow.nodeSurah') }}</span>
            </div>

            <div class="flex justify-center">
              <span class="h-6 w-px bg-[#00d16a]/70" />
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div class="border border-white/12 bg-[#001222] p-3 text-center">
                <div class="mono-eyebrow text-white/50">{{ t('workflow.metricFluency') }}</div>
                <div class="mt-1 text-lg font-bold tabular text-white">0–100</div>
              </div>
              <div class="border border-white/12 bg-[#001222] p-3 text-center">
                <div class="mono-eyebrow text-white/50">{{ t('workflow.metricTajweed') }}</div>
                <div class="mt-1 text-lg font-bold tabular text-white">0–100</div>
              </div>
              <div class="border border-white/12 bg-[#001222] p-3 text-center">
                <div class="mono-eyebrow text-white/50">{{ t('workflow.metricMakhraj') }}</div>
                <div class="mt-1 text-lg font-bold tabular text-white">0–100</div>
              </div>
            </div>

            <div class="flex justify-center">
              <span class="h-6 w-px bg-[#00d16a]/70" />
            </div>

            <div class="flex items-center justify-between border border-[#00d16a]/60 bg-[#001222] px-4 py-3.5">
              <span class="mono-eyebrow text-white">{{ t('workflow.nodeOutput') }}</span>
              <span class="mono-eyebrow text-[#00d16a]">{{ t('workflow.nodeMin', { score: config.public.minPassingScore }) }}</span>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6 space-y-4">
          <button
            v-for="(step, idx) in steps"
            :key="step.code"
            type="button"
            class="w-full text-left border transition-colors p-6 sm:p-7 cursor-pointer"
            :class="activeStep === idx ? 'border-[#00d16a] bg-[#0a2239]' : 'border-white/12 bg-transparent hover:border-white/30'"
            @click="activeStep = idx"
          >
            <div class="flex items-center justify-between mb-3">
              <span class="mono-eyebrow" :class="activeStep === idx ? 'text-[#00d16a]' : 'text-white/50'">
                {{ step.code }} · {{ step.label }}
              </span>
              <UIcon
                :name="activeStep === idx ? 'i-lucide-arrow-up-right' : 'i-lucide-plus'"
                class="h-4 w-4"
                :class="activeStep === idx ? 'text-[#00d16a]' : 'text-white/50'"
              />
            </div>

            <h3 class="text-xl font-bold text-white leading-snug">
              {{ step.title }}
            </h3>

            <div v-if="activeStep === idx" class="mt-4 pt-4 border-t border-white/10">
              <p class="text-sm leading-relaxed text-white/75 mb-4">
                {{ step.detail }}
              </p>
              <ul class="space-y-2">
                <li
                  v-for="bullet in step.bullets"
                  :key="bullet"
                  class="flex items-center gap-2.5 text-sm text-white/85"
                >
                  <span class="h-1.5 w-1.5 shrink-0 bg-[#00d16a]" />
                  <span>{{ bullet }}</span>
                </li>
              </ul>
            </div>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
