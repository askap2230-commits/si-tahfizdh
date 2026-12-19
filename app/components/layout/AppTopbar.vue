<script setup lang="ts">
// Sticky hairline topbar for authenticated dashboards | Topbar sticky garis tipis untuk dashboard
const { session, displayName, logout } = useAuth()
const { t } = useI18n()
const router = useRouter()

async function handleLogout() {
  logout()
  await router.push('/')
}
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-[#e2e5e8] bg-white">
    <div class="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <NuxtLink to="/" class="flex items-center gap-2.5 shrink-0">
          <span class="inline-block h-3.5 w-3.5 rounded-[3px] bg-[#00d16a]" />
          <span class="text-[16px] font-bold tracking-[-0.02em] text-[#001222]">{{ t('common.brandName') }}</span>
        </NuxtLink>
        <span class="hidden sm:inline-block h-5 w-px bg-[#e2e5e8]" />
        <span class="hidden sm:inline-block mono-eyebrow text-[#52606d] truncate">
          {{ session?.role === 'teacher' ? t('dashboard.teacherPanel') : t('dashboard.studentPanel') }}
        </span>
      </div>

      <div class="flex items-center gap-2.5 shrink-0">
        <UiLanguageSwitcher />

        <div class="text-right hidden md:block leading-tight pl-1">
          <div class="text-sm font-semibold text-[#001222] truncate max-w-[180px]">
            {{ displayName }}
          </div>
          <div class="mono-eyebrow text-[#52606d]">
            {{ session?.role === 'teacher' ? t('common.teacher') : t('common.student') }}
          </div>
        </div>

        <button
          type="button"
          class="btn-outline-light !py-2 !px-3.5 !text-[13px]"
          @click="handleLogout"
        >
          <UIcon name="i-lucide-log-out" class="h-4 w-4" />
          <span class="hidden sm:inline">{{ t('common.signOut') }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
