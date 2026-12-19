<script setup lang="ts">
// Teacher management console (Overview, Students CRUD, Recitations, Promotion, Awards)
// Konsol manajemen ustadz (Ringkasan, CRUD Santri, Setoran, Kenaikan Semester, Reward)
import type { RecitationType, Student } from '~/types/serambi'
import { CLASS_OPTIONS, SURAH_LIST, getSurahVerseCount } from '~/data/surah'
import { formatIsoDate, getFirstName, getPredicateLabel, isValidUsername } from '~/utils/tahfizh'

definePageMeta({
  layout: 'dashboard',
})

type TeacherTab = 'summary' | 'students' | 'recitations' | 'promotion' | 'awards'

const store = useSerambiStore()
const auth = useAuth()
const { showToast } = useAppToast()
const { t } = useI18n()
const config = useRuntimeConfig()
const minScore = computed(() => Number(config.public.minPassingScore || 75))

const activeTab = ref<TeacherTab>('summary')

const tabs = computed<{ id: TeacherTab, label: string }[]>(() => [
  { id: 'summary', label: t('dashboard.tabSummary') },
  { id: 'students', label: t('dashboard.tabStudents') },
  { id: 'recitations', label: t('dashboard.tabRecitations') },
  { id: 'promotion', label: t('dashboard.tabPromotion') },
  { id: 'awards', label: t('dashboard.tabReward') },
])

// Guard route for teacher role | Proteksi halaman khusus peran ustadz
onMounted(async () => {
  auth.initSession()
  if (!store.isLoaded.value) await store.loadData()
  if (auth.session.value?.role !== 'teacher') {
    await navigateTo('/login')
  }
})

async function selectTab(tabId: TeacherTab) {
  activeTab.value = tabId

  if (tabId === 'promotion') {
    const unread = store.students.value.filter(s => s.promotionStatus === 'pending' && !(s.promotionMeta && s.promotionMeta.readAt))
    if (unread.length) {
      for (const s of unread) {
        s.promotionMeta = {
          submittedAt: s.promotionMeta?.submittedAt || Date.now(),
          readAt: Date.now(),
          decidedAt: s.promotionMeta?.decidedAt || null,
        }
        s.notification = t('dashboard.notifReadByTeacher')
      }
      await store.saveAll()
    }
  }

  if (tabId === 'summary' || tabId === 'recitations' || tabId === 'awards') {
    await store.refreshIfIdle()
  }
}

const kpis = computed(() => {
  const scored = store.statsList.value.filter(s => s.averageScore > 0)
  const average = scored.length
    ? Math.round(scored.reduce((acc, s) => acc + s.averageScore, 0) / scored.length)
    : 0
  const pendingCount = store.students.value.filter(s => s.promotionStatus === 'pending').length

  return [
    { label: t('dashboard.kpiActiveStudents'), value: store.students.value.length },
    { label: t('dashboard.kpiTotalRecitations'), value: store.recitations.value.length },
    { label: t('dashboard.kpiAverageScore'), value: average || '–', accent: average >= minScore.value },
    { label: t('dashboard.kpiPromotionRequests'), value: pendingCount },
  ]
})

// Student add/edit modal state | State modal tambah/ubah santri
const studentModalOpen = ref(false)
const editingStudent = ref<Student | null>(null)
const studentForm = reactive({ name: '', username: '', className: 'VII', targetJuz: 1 })
const studentFormErr = ref('')

function openAddStudent() {
  editingStudent.value = null
  Object.assign(studentForm, { name: '', username: '', className: 'VII', targetJuz: 1 })
  studentFormErr.value = ''
  studentModalOpen.value = true
}

function openEditStudent(s: Student) {
  editingStudent.value = s
  Object.assign(studentForm, { name: s.name, username: s.username, className: s.className, targetJuz: s.targetJuz })
  studentFormErr.value = ''
  studentModalOpen.value = true
}

async function saveStudentForm() {
  studentFormErr.value = ''
  const normalized = studentForm.username.trim().toLowerCase()
  if (!isValidUsername(normalized)) {
    studentFormErr.value = t('auth.errUsernameInvalid')
    return
  }
  const duplicate = store.students.value.some(s => s.username === normalized && s.id !== editingStudent.value?.id)
  if (duplicate) {
    studentFormErr.value = t('dashboard.usernameTakenOther')
    return
  }

  if (editingStudent.value) {
    editingStudent.value.name = studentForm.name.trim()
    editingStudent.value.username = normalized
    editingStudent.value.className = studentForm.className
    editingStudent.value.targetJuz = Number(studentForm.targetJuz) || 1
  } else {
    store.students.value.push({
      id: Date.now(),
      name: studentForm.name.trim(),
      username: normalized,
      className: studentForm.className,
      targetJuz: Number(studentForm.targetJuz) || 1,
      promotionStatus: '',
      teacherNote: '',
      promotionMeta: null,
      notification: '',
    })
  }
  studentModalOpen.value = false
  await store.saveAll()
  showToast(t('dashboard.studentSaved'), 'success')
}

const deleteTarget = ref<Student | null>(null)

async function confirmDeleteStudent() {
  if (!deleteTarget.value) return
  const target = deleteTarget.value
  deleteTarget.value = null
  const ok = await store.deleteStudentCascade(target.id)
  showToast(ok ? t('dashboard.studentDeleted') : t('dashboard.studentDeleteFailed'), ok ? 'success' : 'danger')
}

// Recitation form state | State form input setoran
const recForm = reactive({
  studentId: 0,
  surah: 'Al-Fatihah',
  type: 'Ziyadah' as RecitationType,
  startVerse: 1,
  endVerse: 7,
  fluency: 85,
  tajweed: 85,
  makhraj: 85,
})

watch(() => store.students.value, (list) => {
  if (!recForm.studentId && list.length > 0) {
    recForm.studentId = list[0]!.id
  }
}, { immediate: true })

const maxVerse = computed(() => getSurahVerseCount(recForm.surah))

watch(() => recForm.surah, () => {
  const limit = maxVerse.value
  if (recForm.startVerse > limit) recForm.startVerse = limit
  if (recForm.endVerse > limit) recForm.endVerse = limit
})

async function submitRecitation() {
  if (!recForm.studentId) {
    showToast(t('dashboard.toastSelectStudent'), 'danger')
    return
  }
  if (recForm.startVerse < 1 || recForm.endVerse > maxVerse.value) {
    showToast(t('dashboard.toastInvalidSurahRange', { surah: recForm.surah, count: maxVerse.value }), 'danger')
    return
  }
  if (recForm.endVerse < recForm.startVerse) {
    showToast(t('dashboard.toastEndBeforeStart'), 'danger')
    return
  }

  store.recitations.value.push({
    id: Date.now(),
    studentId: Number(recForm.studentId),
    surah: recForm.surah,
    startVerse: Number(recForm.startVerse),
    endVerse: Number(recForm.endVerse),
    type: recForm.type,
    fluency: Number(recForm.fluency),
    tajweed: Number(recForm.tajweed),
    makhraj: Number(recForm.makhraj),
    date: formatIsoDate(Date.now()),
  })

  const targetId = Number(recForm.studentId)
  showToast(t('dashboard.toastSavingRecitation'))
  const ok = await store.saveAll()
  if (ok) await store.refreshIfIdle()

  const stat = store.statsList.value.find(x => x.id === targetId)
  const rank = store.rankingList.value.findIndex(x => x.id === targetId) + 1
  if (ok) {
    showToast(
      t('dashboard.toastRecitationSaved', {
        name: stat ? getFirstName(stat.name) : '',
        score: stat?.averageScore ?? 0,
        verses: stat?.newVerses ?? 0,
        rank: rank || '–',
      }),
      'success',
      3800,
    )
  } else {
    showToast(t('dashboard.toastRecitationFailed'), 'danger', 4000)
  }
}

// Academic year & promotion decisions | Tahun ajaran & keputusan kenaikan semester
const semesterDraft = ref('')
watch(() => store.settings.value.activeSemester, (val) => {
  semesterDraft.value = val || ''
}, { immediate: true })

async function saveSemester() {
  store.settings.value.activeSemester = semesterDraft.value.trim()
  await store.saveAll()
  showToast(t('dashboard.academicYearUpdated'), 'success')
}

async function approvePromotion(s: Student) {
  s.promotionStatus = 'approved'
  s.teacherNote = ''
  s.promotionMeta = {
    submittedAt: s.promotionMeta?.submittedAt || Date.now(),
    readAt: s.promotionMeta?.readAt || Date.now(),
    decidedAt: Date.now(),
  }
  s.notification = t('dashboard.notifApproved')
  await store.saveAll()
  showToast(t('dashboard.toastApproved'), 'success')
}

async function resetPromotion(s: Student) {
  s.promotionStatus = ''
  s.teacherNote = ''
  s.promotionMeta = null
  s.notification = ''
  await store.saveAll()
  showToast(t('dashboard.toastReset'))
}

const rejectTarget = ref<Student | null>(null)
const rejectReason = ref('')

function openReject(s: Student) {
  rejectTarget.value = s
  rejectReason.value = t('dashboard.rejectDefaultReason')
}

async function confirmReject() {
  if (!rejectTarget.value) return
  const s = rejectTarget.value
  s.promotionStatus = 'rejected'
  s.teacherNote = rejectReason.value.trim()
  s.promotionMeta = {
    submittedAt: s.promotionMeta?.submittedAt || Date.now(),
    readAt: s.promotionMeta?.readAt || Date.now(),
    decidedAt: Date.now(),
  }
  s.notification = t('dashboard.notifRejected')
  rejectTarget.value = null
  await store.saveAll()
  showToast(t('dashboard.toastRejected'))
}

function getStatusLabel(status: Student['promotionStatus']): string {
  if (status === 'pending') return t('dashboard.statusPending')
  if (status === 'approved') return t('dashboard.statusApproved')
  if (status === 'rejected') return t('dashboard.statusRejected')
  return t('dashboard.statusNone')
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#e2e5e8]">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="relative whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors cursor-pointer"
        :class="activeTab === tab.id ? 'text-[#001222]' : 'text-[#52606d] hover:text-[#001222]'"
        @click="selectTab(tab.id)"
      >
        <span>{{ tab.label }}</span>
        <span
          v-if="tab.id === 'promotion' && activeTab !== 'promotion' && store.unreadRequestCount.value > 0"
          class="ml-1.5 inline-block h-2 w-2 rounded-full bg-[#dc2626]"
        />
        <span
          v-if="activeTab === tab.id"
          class="absolute inset-x-0 bottom-0 h-[2px] bg-[#00d16a]"
        />
      </button>
    </div>

    <template v-if="activeTab === 'summary'">
      <DashboardAwardBanner />
      <DashboardStatLedgerRow :items="kpis" />

      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="mb-4">
          <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.progressEyebrow') }}</p>
          <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.progressTitle') }}</h2>
        </div>

        <div class="overflow-x-auto">
          <table v-if="store.statsList.value.length" class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="border-b border-[#e2e5e8] text-[#52606d]">
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStudent') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colClass') }}</th>
                <th class="mono-eyebrow py-3 pr-4 min-w-[160px]">{{ t('dashboard.colProgress') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colScore') }}</th>
                <th class="mono-eyebrow py-3 text-right">{{ t('dashboard.colPredicate') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#e2e5e8]">
              <tr v-for="s in store.statsList.value" :key="s.id" class="hover:bg-[#f6f5f4]/70">
                <td class="py-3 pr-4 font-medium text-[#001222]">{{ s.name }}</td>
                <td class="py-3 pr-4 text-[#52606d]">{{ s.className }}</td>
                <td class="py-3 pr-4">
                  <div class="h-1.5 w-full bg-[#e2e5e8] rounded-full overflow-hidden">
                    <div
                      class="h-full bg-[#00d16a]"
                      :style="{ width: `${Math.min(100, s.newVerses / 3)}%` }"
                    />
                  </div>
                  <div class="text-xs text-[#52606d] mt-1 tabular">
                    {{ t('dashboard.versesCount', { count: s.newVerses }) }}
                  </div>
                </td>
                <td class="py-3 pr-4 tabular font-semibold">{{ s.averageScore || '–' }}</td>
                <td class="py-3 text-right">
                  <span
                    v-if="s.averageScore"
                    class="mono-eyebrow inline-block px-2 py-0.5 rounded-[4px] border"
                    :class="s.averageScore < minScore
                      ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
                      : 'border-[#00d16a]/60 bg-[#00d16a]/10 text-[#007a3d]'"
                  >
                    {{ getPredicateLabel(s.averageScore) }}
                  </span>
                  <span v-else class="text-[#7b8794]">–</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="py-10 text-center text-sm text-[#52606d]">
            {{ t('dashboard.noStudents') }}
          </div>
        </div>
      </section>
    </template>

    <template v-else-if="activeTab === 'students'">
      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.managementEyebrow') }}</p>
            <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.studentsTitle') }}</h2>
          </div>
          <button type="button" class="btn-brand !py-2 !px-4 !text-sm" @click="openAddStudent">
            <UIcon name="i-lucide-plus" class="h-4 w-4" />
            {{ t('dashboard.addStudent') }}
          </button>
        </div>

        <div class="overflow-x-auto">
          <table v-if="store.students.value.length" class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="border-b border-[#e2e5e8] text-[#52606d]">
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStudent') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colUsername') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colClass') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colTargetJuz') }}</th>
                <th class="mono-eyebrow py-3 text-right">{{ t('dashboard.colActions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#e2e5e8]">
              <tr v-for="s in store.students.value" :key="s.id" class="hover:bg-[#f6f5f4]/70">
                <td class="py-3 pr-4 font-medium text-[#001222]">{{ s.name }}</td>
                <td class="py-3 pr-4 text-[#52606d] font-mono text-xs">{{ s.username }}</td>
                <td class="py-3 pr-4">{{ s.className }}</td>
                <td class="py-3 pr-4 tabular">{{ s.targetJuz }}</td>
                <td class="py-3 text-right whitespace-nowrap space-x-2">
                  <button type="button" class="btn-outline-light !py-1.5 !px-3 !text-xs" @click="openEditStudent(s)">
                    {{ t('common.edit') }}
                  </button>
                  <button type="button" class="btn-danger-outline !py-1.5 !px-3 !text-xs" @click="deleteTarget = s">
                    {{ t('common.delete') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="py-10 text-center text-sm text-[#52606d]">
            {{ t('dashboard.emptyStudentsPrompt') }}
          </div>
        </div>
      </section>
    </template>

    <template v-else-if="activeTab === 'recitations'">
      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="mb-5">
          <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.recitationEyebrow') }}</p>
          <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.newRecitationTitle') }}</h2>
        </div>

        <form class="space-y-4" @submit.prevent="submitRecitation">
          <div class="grid gap-4 sm:grid-cols-3">
            <div>
              <label class="field-label">{{ t('dashboard.colStudent') }}</label>
              <select v-model.number="recForm.studentId" class="field-input" required>
                <option v-for="s in store.students.value" :key="s.id" :value="s.id">
                  {{ s.name }}
                </option>
              </select>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.colSurah') }}</label>
              <select v-model="recForm.surah" class="field-input" required>
                <option v-for="sur in SURAH_LIST" :key="sur.index" :value="sur.name">
                  {{ sur.index }}. {{ sur.name }} ({{ sur.verseCount }})
                </option>
              </select>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.colType') }}</label>
              <select v-model="recForm.type" class="field-input" required>
                <option value="Ziyadah">Ziyadah</option>
                <option value="Murajaah">Murajaah</option>
              </select>
            </div>
          </div>

          <div class="grid gap-4 grid-cols-2 sm:grid-cols-5">
            <div>
              <label class="field-label">{{ t('dashboard.labelStartVerse') }}</label>
              <input v-model.number="recForm.startVerse" type="number" min="1" :max="maxVerse" class="field-input tabular" required>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.labelEndVerse') }}</label>
              <input v-model.number="recForm.endVerse" type="number" min="1" :max="maxVerse" class="field-input tabular" required>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.labelFluency') }}</label>
              <input v-model.number="recForm.fluency" type="number" min="0" max="100" class="field-input tabular" required>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.labelTajweed') }}</label>
              <input v-model.number="recForm.tajweed" type="number" min="0" max="100" class="field-input tabular" required>
            </div>
            <div>
              <label class="field-label">{{ t('dashboard.labelMakhraj') }}</label>
              <input v-model.number="recForm.makhraj" type="number" min="0" max="100" class="field-input tabular" required>
            </div>
          </div>

          <p class="text-xs text-[#52606d]">
            {{ t('dashboard.surahVerseHint', { surah: recForm.surah, count: maxVerse }) }}
          </p>

          <button type="submit" class="btn-brand">
            {{ t('dashboard.saveRecitation') }}
          </button>
        </form>
      </section>

      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <h3 class="text-lg font-bold text-[#001222] mb-4">{{ t('dashboard.historyTitle') }}</h3>
        <DashboardRecitationTable :items="store.recitations.value" show-student-column />
      </section>
    </template>

    <template v-else-if="activeTab === 'promotion'">
      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="mb-4">
          <p class="mono-eyebrow text-[#52606d]">{{ t('dashboard.settingsEyebrow') }}</p>
          <h2 class="text-xl font-bold text-[#001222]">{{ t('dashboard.academicYearTitle') }}</h2>
        </div>

        <form class="flex flex-col sm:flex-row gap-3 sm:items-end" @submit.prevent="saveSemester">
          <div class="flex-1">
            <label class="field-label">{{ t('dashboard.academicYearLabel') }}</label>
            <input
              v-model="semesterDraft"
              type="text"
              class="field-input"
              :placeholder="t('dashboard.academicYearPlaceholder')"
              required
            >
          </div>
          <button type="submit" class="btn-brand !py-2.5">{{ t('common.save') }}</button>
        </form>
      </section>

      <section class="border border-[#e2e5e8] bg-white rounded-[8px] p-5 sm:p-6">
        <div class="mb-4">
          <h3 class="text-lg font-bold text-[#001222]">{{ t('dashboard.promotionTitle') }}</h3>
          <p class="text-sm text-[#52606d] mt-1">
            {{ t('dashboard.promotionHint', { score: minScore }) }}
          </p>
        </div>

        <div class="overflow-x-auto">
          <table v-if="store.statsList.value.length" class="w-full text-left border-collapse text-sm">
            <thead>
              <tr class="border-b border-[#e2e5e8] text-[#52606d]">
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStudent') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colScore') }}</th>
                <th class="mono-eyebrow py-3 pr-4">{{ t('dashboard.colStatus') }}</th>
                <th class="mono-eyebrow py-3 text-right">{{ t('dashboard.colDecision') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#e2e5e8]">
              <tr v-for="s in store.statsList.value" :key="s.id" class="hover:bg-[#f6f5f4]/70">
                <td class="py-3 pr-4 font-medium text-[#001222]">{{ s.name }}</td>
                <td class="py-3 pr-4">
                  <span
                    class="mono-eyebrow inline-block px-2 py-0.5 rounded-[4px] border tabular"
                    :class="s.averageScore < minScore
                      ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
                      : 'border-[#00d16a]/60 bg-[#00d16a]/10 text-[#007a3d]'"
                  >
                    {{ s.averageScore || '–' }}
                  </span>
                </td>
                <td class="py-3 pr-4">
                  <span class="mono-eyebrow text-[#52606d]">{{ getStatusLabel(s.promotionStatus) }}</span>
                  <div v-if="s.teacherNote" class="text-xs text-[#52606d] mt-0.5 max-w-xs">
                    {{ s.teacherNote }}
                  </div>
                </td>
                <td class="py-3 text-right whitespace-nowrap space-x-2">
                  <button type="button" class="btn-brand !py-1.5 !px-3 !text-xs" @click="approvePromotion(s)">
                    {{ t('dashboard.btnApprove') }}
                  </button>
                  <button type="button" class="btn-danger-outline !py-1.5 !px-3 !text-xs" @click="openReject(s)">
                    {{ t('dashboard.btnReject') }}
                  </button>
                  <button type="button" class="btn-outline-light !py-1.5 !px-3 !text-xs" @click="resetPromotion(s)">
                    {{ t('common.reset') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <template v-else-if="activeTab === 'awards'">
      <LazyDashboardHallOfFamePanel is-teacher />
    </template>

    <!-- Add/edit student modal | Modal tambah/ubah santri -->
    <div
      v-if="studentModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#001222]/60 p-4"
      @click.self="studentModalOpen = false"
    >
      <div class="w-full max-w-[440px] rounded-[8px] border border-[#e2e5e8] bg-white p-6">
        <p class="mono-eyebrow text-[#52606d] mb-1">{{ t('dashboard.studentsTitle') }}</p>
        <h3 class="text-lg font-bold text-[#001222] mb-5">
          {{ editingStudent ? t('dashboard.editStudentTitle') : t('dashboard.addStudentTitle') }}
        </h3>

        <form class="space-y-4" @submit.prevent="saveStudentForm">
          <div>
            <label class="field-label">{{ t('auth.fullName') }}</label>
            <input v-model="studentForm.name" type="text" class="field-input" required>
          </div>
          <div>
            <label class="field-label">{{ t('auth.username') }}</label>
            <input v-model="studentForm.username" type="text" autocapitalize="none" class="field-input" required>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="field-label">{{ t('auth.classLabel') }}</label>
              <select v-model="studentForm.className" class="field-input" required>
                <option v-for="c in CLASS_OPTIONS" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>
            <div>
              <label class="field-label">{{ t('auth.targetJuz') }}</label>
              <input v-model.number="studentForm.targetJuz" type="number" min="1" max="30" class="field-input tabular" required>
            </div>
          </div>

          <p v-if="studentFormErr" class="text-sm text-[#b91c1c]">{{ studentFormErr }}</p>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" class="btn-outline-light" @click="studentModalOpen = false">{{ t('common.cancel') }}</button>
            <button type="submit" class="btn-brand">{{ t('common.save') }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Reject promotion modal | Modal tolak pengajuan -->
    <div
      v-if="rejectTarget"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#001222]/60 p-4"
      @click.self="rejectTarget = null"
    >
      <div class="w-full max-w-[440px] rounded-[8px] border border-[#e2e5e8] bg-white p-6">
        <p class="mono-eyebrow text-[#b91c1c] mb-1">{{ t('dashboard.rejectEyebrow') }}</p>
        <h3 class="text-lg font-bold text-[#001222]">{{ rejectTarget.name }}</h3>
        <p class="mt-1 text-sm text-[#52606d] mb-4">{{ t('dashboard.rejectHelp') }}</p>

        <form class="space-y-4" @submit.prevent="confirmReject">
          <div>
            <label class="field-label">{{ t('dashboard.rejectReasonLabel') }}</label>
            <textarea v-model="rejectReason" rows="3" class="field-input" required />
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn-outline-light" @click="rejectTarget = null">{{ t('common.cancel') }}</button>
            <button type="submit" class="btn-danger-outline !bg-[#dc2626] !text-white !border-[#dc2626] !py-2.5 !px-4 !text-sm">
              {{ t('dashboard.rejectSubmit') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <LazyUiConfirmDialog
      v-if="deleteTarget"
      :open="Boolean(deleteTarget)"
      :title="t('dashboard.deleteStudentTitle')"
      :message="t('dashboard.deleteStudentMsg', { name: deleteTarget?.name || '' })"
      :confirm-label="t('common.yesDelete')"
      danger
      @confirm="confirmDeleteStudent"
      @cancel="deleteTarget = null"
    />
  </div>
</template>
