<script setup lang="ts">
// Student portal dashboard (Home, Digital ID Card, Promotion Timeline, History, Awards)
// Dashboard portal santri (Beranda, Kartu Digital, Timeline Kenaikan, Riwayat, Reward)
definePageMeta({
  layout: 'dashboard',
})

type StudentTab = 'home' | 'awards'

const store = useSerambiStore()
const auth = useAuth()
const { showToast } = useAppToast()
const { t } = useI18n()
const config = useRuntimeConfig()
const minScore = computed(() => Number(config.public.minPassingScore || 75))

const activeTab = ref<StudentTab>('home')
const cardModalOpen = ref(false)

onMounted(async () => {
  auth.initSession()
  if (!store.isLoaded.value) await store.loadData()
  if (auth.session.value?.role !== 'student' || !auth.currentStudent.value) {
    await navigateTo('/login')
  }
})

async function selectTab(tabId: StudentTab) {
  activeTab.value = tabId
  await store.refreshIfIdle()
}

const myRecord = computed(() => auth.currentStudent.value)
const myStats = computed(() => store.statsList.value.find(s => s.id === myRecord.value?.id) ?? null)
const myRecitations = computed(() => store.recitations.value.filter(r => r.studentId === myRecord.value?.id))

const kpis = computed(() => [
  { label: t('dashboard.kpiNewVerses'), value: myStats.value?.newVerses ?? 0 },
  { label: t('dashboard.kpiAverageScore'), value: myStats.value?.averageScore || '–', accent: (myStats.value?.averageScore ?? 0) >= minScore.value },
  { label: t('dashboard.kpiTotalRecitations'), value: myStats.value?.recitationCount ?? 0 },
  { label: t('dashboard.kpiTargetJuz'), value: t('dashboard.targetJuzValue', { juz: myRecord.value?.targetJuz ?? 1 }) },
  { label: t('dashboard.kpiAcademicYear'), value: store.settings.value.activeSemester || t('dashboard.defaultSemester') },
])

const statusMessage = computed(() => {
  switch (myRecord.value?.promotionStatus) {
    case 'pending': return t('dashboard.evalMsgPending')
    case 'approved': return t('dashboard.evalMsgApproved')
    case 'rejected': return t('dashboard.evalMsgRejected')
    default: return t('dashboard.evalMsgNone')
  }
})

async function dismissNotification() {
  if (!myRecord.value) return
  myRecord.value.notification = ''
  await store.saveAll()
}

async function submitPromotion() {
  if (!myRecord.value) return
  myRecord.value.promotionStatus = 'pending'
  myRecord.value.teacherNote = ''
  myRecord.value.promotionMeta = { submittedAt: Date.now(), readAt: null, decidedAt: null }
  myRecord.value.notification = t('dashboard.notifSent')
  await store.saveAll()
  showToast(t('dashboard.evalToastSent'), 'success')
}

async function cancelPromotion() {
  if (!myRecord.value) return
  myRecord.value.promotionStatus = ''
  myRecord.value.promotionMeta = null
  myRecord.value.teacherNote = ''
  myRecord.value.notification = ''
  await store.saveAll()
  showToast(t('dashboard.evalToastCancelled'))
}
</script>

<template>
  <div v-if="myRecord" class="space-y-6">
    <div class="flex items-center gap-2 border-b border-[#e2e5e8]">
      <button
        type="button"
        class="relative px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
        :class="activeTab === 'home' ? 'text-[#001222]' : 'text-[#52606d] hover:text-[#001222]'"
        @click="selectTab('home')"
      >
        {{ t('dashboard.tabHome') }}
        <span v-if="activeTab === 'home'" class="absolute inset-x-0 bottom-0 h-[2px] bg-[#00d16a]" />
      </button>
      <button
        type="button"
        class="relative px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
        :class="activeTab === 'awards' ? 'text-[#001222]' : 'text-[#52606d] hover:text-[#001222]'"
        @click="selectTab('awards')"
      >
        {{ t('dashboard.tabReward') }}
        <span v-if="activeTab === 'awards'" class="absolute inset-x-0 bottom-0 h-[2px] bg-[#00d16a]" />
      </button>
    </div>

    <template v-if="activeTab === 'home'">
      <DashboardAwardBanner />

      <div
        v-if="myRecord.notification"
        class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[6px] border border-[#00d16a] bg-white px-4 py-3.5"
      >
        <div class="flex items-center gap-2.5 text-sm font-medium text-[#001222]">
          <UIcon name="i-lucide-bell" class="h-4 w-4 text-[#00a854] shrink-0" />
          <span>{{ myRecord.notification }}</span>
        </div>
        <button type="button" class="btn-outline-light !py-1.5 !px-3 !text-xs self-start sm:self-auto" @click="dismissNotification">
          {{ t('common.close') }}
        </button>
      </div>

      <DashboardStatLedgerRow :items="kpis" />

      <div class="grid gap-6 lg:grid-cols-12">
        <section class="lg:col-span-5 border border-[#e2e5e8] bg-white rounded-[8px] p-6 flex flex-col justify-between">
          <div>
            <p class="mono-eyebrow text-[#52606d] mb-2">{{ t('dashboard.cardEyebrow') }}</p>
            <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.cardTitle') }}</h2>
            <p class="mt-2 text-sm leading-relaxed text-[#52606d]">
              {{ t('dashboard.cardDesc') }}
            </p>
          </div>
          <div class="mt-6">
            <button type="button" class="btn-dark w-full sm:w-auto" @click="cardModalOpen = true">
              <UIcon name="i-lucide-id-card" class="h-4 w-4" />
              {{ t('dashboard.cardOpenBtn') }}
            </button>
          </div>
        </section>

        <section class="lg:col-span-7 border border-[#e2e5e8] bg-white rounded-[8px] p-6">
          <p class="mono-eyebrow text-[#52606d] mb-2">{{ t('dashboard.evalEyebrow') }}</p>
          <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.evalTitle') }}</h2>
          <p class="mt-1.5 text-sm text-[#52606d]">{{ statusMessage }}</p>

          <p v-if="myRecord.teacherNote" class="mt-2 text-sm text-[#001222] bg-[#f6f5f4] border border-[#e2e5e8] rounded-[6px] px-3 py-2">
            <strong>{{ t('dashboard.evalTeacherNote') }}</strong> {{ myRecord.teacherNote }}
          </p>

          <p
            v-if="myStats && myStats.recitationCount > 0 && myStats.averageScore < minScore"
            class="mt-2 text-sm font-medium text-[#b91c1c]"
          >
            {{ t('dashboard.evalBelowMin', { score: myStats.averageScore, min: minScore }) }}
          </p>

          <DashboardStatusTimeline :student="myRecord" />

          <div class="mt-4">
            <template v-if="myRecord.promotionStatus === 'pending'">
              <p class="text-xs text-[#52606d] mb-3">{{ t('dashboard.evalLocked') }}</p>
              <button type="button" class="btn-outline-light" @click="cancelPromotion">
                {{ t('dashboard.evalCancel') }}
              </button>
            </template>
            <template v-else-if="myRecord.promotionStatus === 'approved'">
              <span class="mono-eyebrow inline-block px-2.5 py-1 rounded-[4px] border border-[#00d16a] bg-[#00d16a]/10 text-[#007a3d]">
                {{ t('dashboard.evalApprovedBadge') }}
              </span>
            </template>
            <template v-else>
              <button type="button" class="btn-brand" @click="submitPromotion">
                {{ myRecord.promotionStatus === 'rejected' ? t('dashboard.evalReapply') : t('dashboard.evalApply') }}
              </button>
            </template>
          </div>
        </section>
      </div>

      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="mb-4">
          <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.historyEyebrow') }}</p>
          <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.myHistoryTitle') }}</h2>
        </div>
        <DashboardRecitationTable :items="myRecitations" />
      </section>
    </template>

    <template v-else>
      <LazyDashboardHallOfFamePanel />
    </template>

    <LazyDashboardStudentCardModal
      v-if="cardModalOpen"
      :open="cardModalOpen"
      :student="myRecord"
      @close="cardModalOpen = false"
    />
  </div>
</template>
