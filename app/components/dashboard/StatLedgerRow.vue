<script setup lang="ts">
// Flat hairline KPI row styled like an editorial ledger
// Baris KPI garis tipis datar bergaya buku besar editorial
export interface KpiMetric {
  label: string
  value: string | number
  accent?: boolean
}

defineProps<{
  items: KpiMetric[]
}>()
</script>

<template>
  <div class="grid gap-px bg-[#e2e5e8] border border-[#e2e5e8] grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
    <div
      v-for="item in items"
      :key="item.label"
      class="bg-white p-5 sm:p-6"
    >
      <div class="mono-eyebrow text-[#52606d] mb-3">{{ item.label }}</div>
      <div
        class="text-2xl sm:text-3xl font-bold tracking-[-0.03em] tabular"
        :class="item.accent ? 'text-[#00a854]' : 'text-[#001222]'"
      >
        {{ item.value }}
      </div>
    </div>
  </div>
</template>
