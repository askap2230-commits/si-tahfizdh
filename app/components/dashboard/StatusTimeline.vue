<script setup lang="ts">
// 3-step semester promotion timeline | Timeline 3 langkah pengajuan kenaikan semester
import type { Student } from '~/types/serambi'
import { formatDisplayDateTime } from '~/utils/tahfizh'

const props = defineProps<{
  student: Student
}>()

const { locale, t } = useI18n()

const steps = computed(() => {
  const meta = props.student.promotionMeta
  if (!meta) return []
  const decisionStatus = props.student.promotionStatus === 'approved'
    ? t('dashboard.statusApproved')
    : props.student.promotionStatus === 'rejected'
      ? t('dashboard.statusRejected')
      : ''

  return [
    {
      done: true,
      title: t('dashboard.tlSent'),
      time: formatDisplayDateTime(meta.submittedAt || Date.now(), locale.value),
    },
    {
      done: Boolean(meta.readAt),
      title: t('dashboard.tlRead'),
      time: meta.readAt ? formatDisplayDateTime(meta.readAt, locale.value) : t('dashboard.tlWaitRead'),
    },
    {
      done: Boolean(meta.decidedAt),
      title: decisionStatus ? t('dashboard.tlDecisionWith', { status: decisionStatus }) : t('dashboard.tlDecision'),
      time: meta.decidedAt ? formatDisplayDateTime(meta.decidedAt, locale.value) : t('dashboard.tlWaitDecision'),
    },
  ]
})
</script>

<template>
  <div v-if="steps.length" class="space-y-3 my-4">
    <div
      v-for="(step, idx) in steps"
      :key="idx"
      class="flex items-start gap-3"
      :class="step.done ? 'opacity-100' : 'opacity-50'"
    >
      <span
        class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[4px] border text-xs font-bold"
        :class="step.done ? 'border-[#00d16a] bg-[#00d16a] text-[#001222]' : 'border-[#cbd2d9] bg-white text-[#52606d]'"
      >
        <UIcon v-if="step.done" name="i-lucide-check" class="h-3.5 w-3.5" />
        <span v-else>·</span>
      </span>
      <div class="leading-tight">
        <div class="text-sm font-semibold text-[#001222]">{{ step.title }}</div>
        <div class="text-xs text-[#52606d] mt-0.5 tabular">{{ step.time }}</div>
      </div>
    </div>
  </div>
</template>
