<script setup lang="ts">
// Adyen-inspired morphing header: transparent over dark hero, floating pills when scrolled
// Header morphing ala Adyen: transparan di atas hero gelap, kapsul mengambang saat di-scroll
import type { UserRole } from '~/types/serambi'

const emit = defineEmits<{ openAuth: [role?: UserRole] }>()
const { t } = useI18n()

const isScrolled = ref(false)
const isMobileOpen = ref(false)

function handleScroll() {
  isScrolled.value = window.scrollY > 56
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})

const navItems = computed(() => [
  { label: t('nav.program'), href: '#program' },
  { label: t('nav.workflow'), href: '#workflow' },
  { label: t('nav.roles'), href: '#roles' },
  { label: t('nav.metrics'), href: '#metrics' },
])
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-40 pointer-events-none">
    <!-- Initial transparent top bar | Tampilan awal transparan di atas hero -->
    <div
      v-show="!isScrolled"
      class="pointer-events-auto mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-10 text-white transition-opacity duration-150"
    >
      <div class="flex items-center gap-6">
        <NuxtLink to="/" class="flex items-center gap-2.5">
          <span class="inline-block h-3.5 w-3.5 rounded-[3px] bg-[#00d16a]" />
          <span class="text-[17px] font-bold tracking-[-0.02em] text-white">{{ t('common.brandName') }}</span>
        </NuxtLink>

        <span class="hidden md:inline-block h-5 w-px bg-white/20" />

        <nav class="hidden md:flex items-center gap-6 text-[14px] font-medium text-white/85">
          <a
            v-for="item in navItems"
            :key="item.href"
            :href="item.href"
            class="transition-colors hover:text-white"
          >
            {{ item.label }}
          </a>
        </nav>
      </div>

      <div class="flex items-center gap-3">
        <UiLanguageSwitcher dark />

        <button
          type="button"
          class="hidden sm:inline-flex items-center gap-1.5 text-[14px] font-medium text-white/85 hover:text-white px-2 py-1.5 transition-colors cursor-pointer"
          @click="emit('openAuth', 'teacher')"
        >
          <UIcon name="i-lucide-user" class="h-4 w-4" />
          {{ t('common.teacher') }}
        </button>

        <button
          type="button"
          class="btn-brand !py-2.5 !px-4 !text-[14px]"
          @click="emit('openAuth', 'student')"
        >
          {{ t('common.signIn') }}
        </button>
      </div>
    </div>

    <!-- Scrolled floating pill state | Mode kapsul mengambang saat di-scroll -->
    <div
      v-show="isScrolled"
      class="mx-auto flex max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-10 pt-3.5"
    >
      <div class="pointer-events-auto flex items-center gap-3 rounded-[8px] border border-[#e2e5e8] bg-white px-3.5 py-2 shadow-sm">
        <NuxtLink to="/" class="flex items-center gap-2">
          <span class="inline-block h-3 w-3 rounded-[2px] bg-[#00d16a]" />
          <span class="text-[15px] font-bold tracking-[-0.02em] text-[#001222]">{{ t('common.brandShort') }}</span>
        </NuxtLink>
        <span class="h-4 w-px bg-[#e2e5e8]" />
        <button
          type="button"
          class="flex items-center justify-center p-1 text-[#001222] hover:bg-[#f6f5f4] rounded-[4px] transition-colors cursor-pointer"
          :aria-label="t('nav.openMenu')"
          @click="isMobileOpen = !isMobileOpen"
        >
          <UIcon :name="isMobileOpen ? 'i-lucide-x' : 'i-lucide-menu'" class="h-4 w-4" />
        </button>
      </div>

      <div class="pointer-events-auto flex items-center gap-2">
        <UiLanguageSwitcher class="hidden sm:inline-flex shadow-sm" />
        <button
          type="button"
          class="btn-brand !py-2.5 !px-4 !text-[14px] shadow-sm"
          @click="emit('openAuth', 'student')"
        >
          {{ t('common.openPortal') }}
        </button>
      </div>
    </div>

    <!-- Compact floating dropdown menu | Menu dropdown ringkas saat mode mengambang -->
    <div
      v-if="isScrolled && isMobileOpen"
      class="pointer-events-auto mx-4 sm:mx-6 lg:mx-10 mt-2 w-60 rounded-[8px] border border-[#e2e5e8] bg-white p-2 shadow-sm"
    >
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        class="block rounded-[6px] px-3 py-2 text-sm font-medium text-[#001222] hover:bg-[#f6f5f4]"
        @click="isMobileOpen = false"
      >
        {{ item.label }}
      </a>
      <div class="my-1.5 border-t border-[#e2e5e8]" />
      <button
        type="button"
        class="block w-full rounded-[6px] px-3 py-2 text-left text-sm font-medium text-[#001222] hover:bg-[#f6f5f4] cursor-pointer"
        @click="isMobileOpen = false; emit('openAuth', 'teacher')"
      >
        {{ t('nav.teacherLogin') }}
      </button>
      <div class="mt-2 px-3 pb-1 flex sm:hidden">
        <UiLanguageSwitcher />
      </div>
    </div>
  </header>
</template>
