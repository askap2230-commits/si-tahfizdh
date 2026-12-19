<script setup lang="ts">
// Responsive recitation history table (max 30 latest entries)
// Tabel riwayat setoran responsif (maksimal 30 catatan terbaru)
import type { Recitation } from '~/types/serambi'
import { calculateRecitationAverage } from '~/utils/tahfizh'

const props = defineProps<{
  items: Recitation[]
  showStudentColumn?: boolean
}>()

const store = useSerambiStore()
const config = useRuntimeConfig()
const { t } = useI18n()
const minScore = computed(() => Number(config.public.minPassingScore || 75))

const sorted = computed(() =>
  [...props.items]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 30),
)
</script>

<template>
  <div class="overflow-x-auto">
    <table v-if="sorted.length" class="w-full text-left border-collapse text-sm">
      <thead>
        <tr class="border-b border-[#e2e5e8] text-[#52606d]">
          <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colDate') }}</th>
          <th v-if="showStudentColumn" class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStudent') }}</th>
          <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colSurah') }}</th>
          <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colVerses') }}</th>
          <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colType') }}</th>
          <th class="mono-eyebrow py-3 text-right">{{ t('dashboard.colScore') }}</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#e2e5e8]">
        <tr
          v-for="row in sorted"
          :key="row.id"
          class="hover:bg-[#f6f5f4]/70 transition-colors"
        >
          <td class="py-3 pr-4 whitespace-nowrap tabular text-[#52606d]">{{ row.date }}</td>
          <td v-if="showStudentColumn" class="py-3 pr-4 whitespace-nowrap font-medium text-[#001222]">
            {{ store.getStudentName(row.studentId) }}
          </td>
          <td class="py-3 pr-4 whitespace-nowrap font-medium text-[#001222]">{{ row.surah }}</td>
          <td class="py-3 pr-4 whitespace-nowrap tabular text-[#52606d]">{{ row.startVerse }}–{{ row.endVerse }}</td>
          <td class="py-3 pr-4 whitespace-nowrap">
            <span
              class="mono-eyebrow inline-block px-2 py-0.5 rounded-[4px] border"
              :class="row.type === 'Ziyadah'
                ? 'border-[#00d16a]/60 bg-[#00d16a]/10 text-[#007a3d]'
                : 'border-[#cbd2d9] bg-[#f6f5f4] text-[#52606d]'"
            >
              {{ row.type }}
            </span>
          </td>
          <td class="py-3 text-right whitespace-nowrap">
            <span
              class="mono-eyebrow inline-block px-2 py-0.5 rounded-[4px] border tabular font-semibold"
              :class="calculateRecitationAverage(row) < minScore
                ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
                : 'border-[#00d16a]/60 bg-[#00d16a]/10 text-[#007a3d]'"
            >
              {{ calculateRecitationAverage(row) }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="py-10 text-center text-sm text-[#52606d]">
      {{ t('dashboard.noRecitations') }}
    </div>
  </div>
</template>
