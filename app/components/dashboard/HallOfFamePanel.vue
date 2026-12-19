<script setup lang="ts">
// Editorial Hall of Fame podium and leaderboard | Podium dan papan peringkat Hall of Fame gaya editorial
import { getFirstName } from '~/utils/tahfizh'

const props = defineProps<{
  isTeacher?: boolean
}>()

const store = useSerambiStore()
const { showToast } = useAppToast()
const { t } = useI18n()

const podium = computed(() => {
  const list = store.rankingList.value
  return [
    { rank: 2, item: list[1] ?? null, label: t('dashboard.hofRankLabel', { rank: '02' }) },
    { rank: 1, item: list[0] ?? null, label: t('dashboard.hofRankLabel', { rank: '01' }) },
    { rank: 3, item: list[2] ?? null, label: t('dashboard.hofRankLabel', { rank: '03' }) },
  ]
})

async function assignAward(id: number, name: string) {
  store.awardStudentId.value = id
  await store.saveAll()
  showToast(t('dashboard.hofAwardToast', { name }), 'success')
}
</script>

<template>
  <div class="space-y-6">
    <DashboardAwardBanner />

    <div class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-[#e2e5e8]">
        <div>
          <p class="mono-eyebrow text-[#00a854] mb-1">{{ t('dashboard.hofEyebrow') }}</p>
          <h2 class="text-2xl font-bold tracking-[-0.02em] text-[#001222]">{{ t('dashboard.hofTitle') }}</h2>
        </div>
        <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.hofFormula') }}</p>
      </div>

      <div v-if="store.rankingList.value.length" class="grid gap-4 sm:grid-cols-3 my-8 items-end">
        <div
          v-for="slot in podium"
          :key="slot.rank"
          class="border p-6 text-center transition-colors"
          :class="slot.rank === 1
            ? 'bg-[#001222] text-white border-[#001222] sm:py-10 order-first sm:order-none'
            : 'bg-[#f6f5f4] text-[#001222] border-[#e2e5e8]'"
        >
          <template v-if="slot.item">
            <div
              class="mono-eyebrow mb-4"
              :class="slot.rank === 1 ? 'text-[#00d16a]' : 'text-[#52606d]'"
            >
              {{ slot.label }}
            </div>
            <div class="text-xl font-bold tracking-[-0.015em]">
              {{ getFirstName(slot.item.name) }}
            </div>
            <div
              class="mt-1.5 text-sm tabular"
              :class="slot.rank === 1 ? 'text-white/75' : 'text-[#52606d]'"
            >
              {{ t('dashboard.colScore') }} {{ slot.item.averageScore }} · {{ t('dashboard.versesCount', { count: slot.item.newVerses }) }}
            </div>

            <button
              v-if="props.isTeacher"
              type="button"
              class="mt-5"
              :class="slot.rank === 1 ? 'btn-brand !py-2 !px-3.5 !text-xs' : 'btn-outline-light !py-2 !px-3.5 !text-xs'"
              @click="assignAward(slot.item.id, slot.item.name)"
            >
              {{ t('dashboard.hofGiveAward') }}
            </button>
          </template>
          <template v-else>
            <div class="mono-eyebrow text-[#7b8794]">{{ slot.label }}</div>
            <div class="mt-2 text-sm text-[#7b8794]">{{ t('dashboard.hofEmptySlot') }}</div>
          </template>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table v-if="store.rankingList.value.length" class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="border-b border-[#e2e5e8] text-[#52606d]">
              <th class="mono-eyebrow py-3 pr-4">#</th>
              <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStudent') }}</th>
              <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colScore') }}</th>
              <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colNewVerses') }}</th>
              <th class="mono-eyebrow py-3 text-right">{{ t('dashboard.colRankScore') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#e2e5e8]">
            <tr
              v-for="(row, i) in store.rankingList.value"
              :key="row.id"
              class="hover:bg-[#f6f5f4]/70"
            >
              <td class="py-3 pr-4 tabular font-semibold text-[#52606d]">{{ i + 1 }}</td>
              <td class="py-3 pr-4 font-medium text-[#001222]">{{ row.name }}</td>
              <td class="py-3 pr-4 tabular">{{ row.averageScore }}</td>
              <td class="py-3 pr-4 tabular">{{ row.newVerses }}</td>
              <td class="py-3 text-right tabular font-bold text-[#001222]">{{ row.rankingPoints.toFixed(1) }}</td>
            </tr>
          </tbody>
        </table>
        <div v-else class="py-10 text-center text-sm text-[#52606d]">
          {{ t('dashboard.hofNoData') }}
        </div>
      </div>
    </div>
  </div>
</template>
