<script setup lang="ts">
// Midnight #001222 footer inspired by Adyen.com | Footer #001222 inspirasi Adyen.com
const { t } = useI18n()
</script>

<template>
  <footer class="bg-[#001222] text-white">
    <div class="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
      <div class="grid gap-12 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <div class="flex items-center gap-2.5 mb-5">
            <span class="inline-block h-3.5 w-3.5 rounded-[3px] bg-[#00d16a]" />
            <span class="text-lg font-bold tracking-[-0.02em]">{{ t('common.brandName') }}</span>
          </div>
          <p class="text-sm leading-relaxed text-white/65 max-w-sm">
            {{ t('footer.description') }}
          </p>
          <p class="mt-5 font-[var(--font-arabic)] text-xl text-[#00d16a]/90">
            سَرَامْبِي القُرْآن
          </p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-7">
          <div>
            <p class="mono-eyebrow text-white/45 mb-4">{{ t('footer.navHeading') }}</p>
            <ul class="space-y-2.5 text-sm text-white/80">
              <li><a href="#program" class="hover:text-white transition-colors">{{ t('nav.program') }}</a></li>
              <li><a href="#workflow" class="hover:text-white transition-colors">{{ t('nav.workflow') }}</a></li>
              <li><a href="#roles" class="hover:text-white transition-colors">{{ t('nav.roles') }}</a></li>
              <li><a href="#metrics" class="hover:text-white transition-colors">{{ t('nav.metrics') }}</a></li>
            </ul>
          </div>

          <div>
            <p class="mono-eyebrow text-white/45 mb-4">{{ t('footer.quickHeading') }}</p>
            <ul class="space-y-2.5 text-sm text-white/80">
              <li><NuxtLink to="/login" class="hover:text-white transition-colors">{{ t('common.openPortal') }}</NuxtLink></li>
              <li><NuxtLink to="/dashboard/student" class="hover:text-white transition-colors">{{ t('footer.studentHome') }}</NuxtLink></li>
              <li><NuxtLink to="/dashboard/teacher" class="hover:text-white transition-colors">{{ t('footer.teacherPanel') }}</NuxtLink></li>
            </ul>
          </div>

          <div class="col-span-2 sm:col-span-1">
            <p class="mono-eyebrow text-white/45 mb-4">{{ t('footer.locationHeading') }}</p>
            <p class="text-sm leading-relaxed text-white/75">
              {{ t('footer.addressLine1') }}<br>
              {{ t('footer.addressLine2') }}<br>
              {{ t('footer.addressLine3') }}
            </p>
          </div>
        </div>
      </div>

      <div class="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-5 mono-eyebrow text-white/45">
          <span>© 2026 SERAMBI QUR’AN</span>
          <span>NUXT 4</span>
          <span>{{ t('footer.regionLabel') }}</span>
        </div>
        <div class="flex items-center gap-4">
          <UiLanguageSwitcher dark />
          <div class="flex items-center gap-2 text-xs text-white/50">
            <span class="inline-block h-2 w-2 rounded-full bg-[#00d16a]" />
            <span class="mono-eyebrow">{{ t('footer.connectedBadge') }}</span>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
