<script setup lang="ts">
// 50/50 split interactive accordion comparing Student and Teacher portals
// Akordeon split interaktif 50/50 membandingkan Portal Santri dan Panel Ustadz
import type { UserRole } from '~/types/serambi'

const emit = defineEmits<{ openAuth: [role?: UserRole] }>()
const { t } = useI18n()
const activeIdx = ref(0)

const roles = computed(() => [
  {
    key: 'student' as UserRole,
    code: t('roles.studentCode'),
    title: t('roles.studentTitle'),
    summary: t('roles.studentSummary'),
    points: [t('roles.studentP1'), t('roles.studentP2'), t('roles.studentP3'), t('roles.studentP4')],
    cta: t('roles.studentCta'),
    panelTag: t('roles.studentTag'),
    panelMetric: t('roles.studentMetric'),
    panelNote: t('roles.studentNote'),
  },
  {
    key: 'teacher' as UserRole,
    code: t('roles.teacherCode'),
    title: t('roles.teacherTitle'),
    summary: t('roles.teacherSummary'),
    points: [t('roles.teacherP1'), t('roles.teacherP2'), t('roles.teacherP3'), t('roles.teacherP4')],
    cta: t('roles.teacherCta'),
    panelTag: t('roles.teacherTag'),
    panelMetric: t('roles.teacherMetric'),
    panelNote: t('roles.teacherNote'),
  },
])

const current = computed(() => roles.value[activeIdx.value] ?? roles.value[0]!)
</script>

<template>
  <section id="roles" class="bg-white py-20 sm:py-28 border-b border-[#e2e5e8]">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
      <div class="mb-12">
        <p class="mono-eyebrow text-[#00a854] mb-4">{{ t('roles.eyebrow') }}</p>
        <h2 class="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#001222]">
          {{ t('roles.title') }}
        </h2>
      </div>

      <div class="grid gap-0 lg:grid-cols-2 border border-[#e2e5e8]">
        <div class="divide-y divide-[#e2e5e8]">
          <button
            v-for="(item, idx) in roles"
            :key="item.key"
            type="button"
            class="relative block w-full p-7 sm:p-10 text-left transition-colors cursor-pointer"
            :class="activeIdx === idx ? 'bg-white' : 'bg-[#f6f5f4]/60 hover:bg-[#f6f5f4]'"
            @click="activeIdx = idx"
          >
            <div class="flex items-center justify-between mb-3">
              <span class="mono-eyebrow" :class="activeIdx === idx ? 'text-[#00a854]' : 'text-[#7b8794]'">
                {{ item.code }}
              </span>
              <UIcon
                :name="activeIdx === idx ? 'i-lucide-minus' : 'i-lucide-plus'"
                class="h-4 w-4 text-[#001222]"
              />
            </div>

            <h3 class="text-2xl font-bold tracking-[-0.02em] text-[#001222]">
              {{ item.title }}
            </h3>

            <div v-if="activeIdx === idx" class="mt-4">
              <p class="text-sm sm:text-[15px] leading-relaxed text-[#52606d] mb-5">
                {{ item.summary }}
              </p>
              <ul class="space-y-2.5 mb-6">
                <li
                  v-for="pt in item.points"
                  :key="pt"
                  class="flex items-start gap-2.5 text-sm text-[#001222]"
                >
                  <UIcon name="i-lucide-check" class="h-4 w-4 text-[#00a854] shrink-0 mt-0.5" />
                  <span>{{ pt }}</span>
                </li>
              </ul>
              <span
                class="btn-brand !py-2.5 !px-4 !text-sm"
                @click.stop="emit('openAuth', item.key)"
              >
                {{ item.cta }}
                <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
              </span>
            </div>

            <span
              v-if="activeIdx === idx"
              class="absolute inset-x-0 bottom-0 h-[3px] bg-[#00d16a]"
            />
          </button>
        </div>

        <div class="bg-[#001222] text-white p-8 sm:p-12 flex flex-col justify-between min-h-[340px]">
          <div>
            <span class="mono-eyebrow text-[#00d16a]">{{ current.panelTag }}</span>
            <div class="mt-8 text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-none">
              {{ current.panelMetric }}
            </div>
            <p class="mt-5 text-sm sm:text-base leading-relaxed text-white/75 max-w-md">
              {{ current.panelNote }}
            </p>
          </div>

          <div class="mt-10 pt-6 border-t border-white/12 flex items-center justify-between">
            <span class="mono-eyebrow text-white/50">{{ t('common.locationShort') }}</span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00d16a] hover:underline cursor-pointer"
              @click="emit('openAuth', current.key)"
            >
              {{ t('roles.openNow') }}
              <UIcon name="i-lucide-arrow-right" class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
