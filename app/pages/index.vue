<script setup lang="ts">
// Public landing page using Adyen-inspired rhythm & Nuxt 4 Lazy* components
// Halaman landing publik dengan ritme inspirasi Adyen & komponen Lazy* Nuxt 4
import type { UserRole } from '~/types/serambi'

definePageMeta({
  layout: false,
})

const auth = useAuth()
const router = useRouter()

const authOpen = ref(false)
const authRole = ref<UserRole>('student')

function openAuth(role: UserRole = 'student') {
  if (auth.session.value) {
    router.push(auth.session.value.role === 'teacher' ? '/dashboard/teacher' : '/dashboard/student')
    return
  }
  authRole.value = role
  authOpen.value = true
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#001222]">
    <LayoutSiteHeader @open-auth="openAuth" />

    <main class="flex-1">
      <!-- Above-the-fold Hero loads eagerly for optimal LCP | Hero awal dimuat eager untuk LCP optimal -->
      <LandingHeroSection @open-auth="openAuth" />
      <LandingValueCards />

      <!-- Below-the-fold sections use Nuxt Lazy* code splitting | Section bawah memakai pemisahan kode Lazy* Nuxt -->
      <LazyLandingPlatformShowcase />
      <LazyLandingRoleSplitAccordion @open-auth="openAuth" />
      <LazyLandingLedgerMetrics />
      <LazyLandingFeatureBento />
      <LazyLandingFinalCtaBanner @open-auth="openAuth" />
    </main>

    <LayoutSiteFooter />

    <LazyAuthModal
      v-if="authOpen"
      :open="authOpen"
      :initial-role="authRole"
      @close="authOpen = false"
    />
  </div>
</template>
