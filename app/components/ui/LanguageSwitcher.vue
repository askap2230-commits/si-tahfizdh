<script setup lang="ts">
// Minimalist hairline language switcher (ID | EN) | Pengalih bahasa minimalis garis tipis (ID | EN)
const props = defineProps<{
  dark?: boolean
}>()

const { locale, setLocale, t } = useI18n()

async function switchTo(code: 'id' | 'en') {
  if (locale.value === code) return
  await setLocale(code)
}
</script>

<template>
  <div
    class="inline-flex items-center rounded-[6px] border p-0.5 text-[11px] font-mono font-medium"
    :class="props.dark ? 'border-white/20 bg-white/5' : 'border-[#cbd2d9] bg-[#f6f5f4]'"
    role="group"
    :aria-label="t('nav.language')"
  >
    <button
      type="button"
      class="rounded-[4px] px-2 py-1 transition-colors cursor-pointer"
      :class="locale === 'id'
        ? (props.dark ? 'bg-[#00d16a] text-[#001222]' : 'bg-[#001222] text-white')
        : (props.dark ? 'text-white/75 hover:text-white' : 'text-[#52606d] hover:text-[#001222]')"
      @click="switchTo('id')"
    >
      ID
    </button>
    <button
      type="button"
      class="rounded-[4px] px-2 py-1 transition-colors cursor-pointer"
      :class="locale === 'en'
        ? (props.dark ? 'bg-[#00d16a] text-[#001222]' : 'bg-[#001222] text-white')
        : (props.dark ? 'text-white/75 hover:text-white' : 'text-[#52606d] hover:text-[#001222]')"
      @click="switchTo('en')"
    >
      EN
    </button>
  </div>
</template>
