<script setup lang="ts">
// Dual-role authentication modal & standalone form (student & teacher)
// Modal & form autentikasi dua peran (santri & ustadz)
import type { UserRole } from '~/types/serambi'
import { CLASS_OPTIONS } from '~/data/surah'
import { isValidUsername } from '~/utils/tahfizh'

const props = defineProps<{
  open?: boolean
  standalone?: boolean
  initialRole?: UserRole
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useSerambiStore()
const auth = useAuth()
const { showToast } = useAppToast()
const { t } = useI18n()
const router = useRouter()
const config = useRuntimeConfig()

const role = ref<UserRole>(props.initialRole || 'student')
const mode = ref<'login' | 'register' | 'reset'>('login')
const showPassword = ref(false)
const errorMsg = ref('')
const isSubmitting = ref(false)

const form = reactive({
  name: '',
  username: '',
  newUsername: '',
  password: '',
  recoveryCode: '',
  className: 'VII',
  targetJuz: 1,
})

watch(() => props.initialRole, (val) => {
  if (val) {
    role.value = val
    mode.value = 'login'
    errorMsg.value = ''
  }
})

watch(() => props.open, (isOpen) => {
  if (isOpen) {
    errorMsg.value = ''
    showPassword.value = false
  }
})

function switchRole(next: UserRole) {
  role.value = next
  mode.value = 'login'
  errorMsg.value = ''
}

function switchMode(next: 'login' | 'register' | 'reset') {
  mode.value = next
  errorMsg.value = ''
}

const headingText = computed(() => {
  if (mode.value === 'login') return t('auth.titleLogin')
  if (mode.value === 'register') return t('auth.titleRegister')
  return role.value === 'student' ? t('auth.titleResetStudent') : t('auth.titleResetTeacher')
})

const subText = computed(() => {
  if (mode.value === 'login') return t('auth.subLogin')
  if (mode.value === 'register') return t('auth.subRegister')
  return role.value === 'student' ? t('auth.subResetStudent') : t('auth.subResetTeacher')
})

// Handle login, registration, and recovery submission | Tangani kirim form masuk, daftar, dan pemulihan
async function handleSubmit() {
  errorMsg.value = ''
  const normalizedUser = form.username.trim().toLowerCase()

  if (!store.isLoaded.value) {
    await store.loadData()
  }

  isSubmitting.value = true
  try {
    if (role.value === 'student') {
      const existing = store.students.value.find(s => s.username === normalizedUser)

      if (mode.value === 'login') {
        if (!existing) {
          errorMsg.value = t('auth.errStudentNotFound')
          return
        }
        auth.setSession({ role: 'student', id: existing.id })
        showToast(t('auth.toastWelcome', { name: existing.name }), 'success')
        emit('close')
        await router.push('/dashboard/student')
        return
      }

      if (mode.value === 'register') {
        if (!form.name.trim()) {
          errorMsg.value = t('auth.errFullNameRequired')
          return
        }
        if (existing) {
          errorMsg.value = t('auth.errUsernameTaken')
          return
        }
        if (!isValidUsername(normalizedUser)) {
          errorMsg.value = t('auth.errUsernameInvalid')
          return
        }
        const juzVal = Number(form.targetJuz)
        if (juzVal < 1 || juzVal > 30) {
          errorMsg.value = t('auth.errJuzRange')
          return
        }

        const newId = Date.now()
        store.students.value.push({
          id: newId,
          name: form.name.trim(),
          username: normalizedUser,
          className: form.className,
          targetJuz: juzVal,
          promotionStatus: '',
          teacherNote: '',
          promotionMeta: null,
          notification: '',
        })
        await store.saveAll()
        auth.setSession({ role: 'student', id: newId })
        showToast(t('auth.toastStudentCreated'), 'success')
        emit('close')
        await router.push('/dashboard/student')
        return
      }

      // Change student username | Ganti nama pengguna santri
      const nextUser = form.newUsername.trim().toLowerCase()
      if (!existing) {
        errorMsg.value = t('auth.errOldUsernameNotFound')
        return
      }
      if (!isValidUsername(nextUser)) {
        errorMsg.value = t('auth.errUsernameInvalid')
        return
      }
      if (store.students.value.some(s => s.username === nextUser)) {
        errorMsg.value = t('auth.errNewUsernameTaken')
        return
      }
      existing.username = nextUser
      await store.saveAll()
      mode.value = 'login'
      form.username = nextUser
      form.newUsername = ''
      showToast(t('auth.toastUsernameUpdated'), 'success')
      return
    }

    // Teacher role | Peran ustadz
    const existingTeacher = store.teachers.value.find(item => item.username === normalizedUser)

    if (mode.value === 'login') {
      if (!existingTeacher || existingTeacher.password !== form.password) {
        errorMsg.value = t('auth.errTeacherInvalid')
        return
      }
      auth.setSession({ role: 'teacher', username: existingTeacher.username })
      showToast(t('auth.toastWelcome', { name: existingTeacher.name }), 'success')
      emit('close')
      await router.push('/dashboard/teacher')
      return
    }

    if (mode.value === 'register') {
      if (!form.name.trim()) {
        errorMsg.value = t('auth.errFullNameRequired')
        return
      }
      if (existingTeacher) {
        errorMsg.value = t('auth.errUsernameTaken')
        return
      }
      if (!isValidUsername(normalizedUser)) {
        errorMsg.value = t('auth.errUsernameInvalid')
        return
      }
      if (form.password.length < 6) {
        errorMsg.value = t('auth.errPasswordMin')
        return
      }
      const entry = {
        username: normalizedUser,
        password: form.password,
        name: form.name.trim(),
      }
      store.teachers.value.push(entry)
      await store.upsertTeacher(entry)
      auth.setSession({ role: 'teacher', username: normalizedUser })
      showToast(t('auth.toastTeacherCreated'), 'success')
      emit('close')
      await router.push('/dashboard/teacher')
      return
    }

    // Recover teacher account | Pemulihan akun ustadz
    const expectedCode = String(config.public.recoveryCode || 'SERAMBI-2026')
    if (form.recoveryCode !== expectedCode) {
      errorMsg.value = t('auth.errRecoveryInvalid')
      return
    }
    if (!existingTeacher) {
      errorMsg.value = t('auth.errTeacherNotFound')
      return
    }
    if (form.password.length < 6) {
      errorMsg.value = t('auth.errPasswordMin')
      return
    }
    existingTeacher.password = form.password
    if (form.newUsername.trim()) {
      existingTeacher.username = form.newUsername.trim().toLowerCase()
    }
    await store.upsertTeacher(existingTeacher)
    mode.value = 'login'
    form.recoveryCode = ''
    form.password = ''
    showToast(t('auth.toastPasswordUpdated'), 'success')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div
    v-if="standalone || open"
    :class="standalone ? 'w-full max-w-[440px] mx-auto' : 'fixed inset-0 z-50 flex items-center justify-center bg-[#001222]/70 p-4 overflow-y-auto'"
    @click.self="!standalone && emit('close')"
  >
    <div class="relative w-full max-w-[440px] rounded-[8px] border border-[#e2e5e8] bg-white p-6 sm:p-8">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-2">
          <span class="h-2.5 w-2.5 rounded-[2px] bg-[#00d16a]" />
          <span class="mono-eyebrow text-[#52606d]">{{ t('auth.portalTag') }}</span>
        </div>
        <button
          v-if="!standalone"
          type="button"
          class="p-1.5 rounded-[6px] text-[#52606d] hover:bg-[#f6f5f4] hover:text-[#001222] transition-colors cursor-pointer"
          :aria-label="t('auth.closeAria')"
          @click="emit('close')"
        >
          <UIcon name="i-lucide-x" class="h-4 w-4" />
        </button>
      </div>

      <!-- Role switcher | Pengalih peran -->
      <div class="grid grid-cols-2 rounded-[6px] border border-[#e2e5e8] bg-[#f6f5f4] p-1 mb-6">
        <button
          type="button"
          class="rounded-[4px] py-2 text-sm font-semibold transition-colors cursor-pointer"
          :class="role === 'student' ? 'bg-[#001222] text-white' : 'text-[#52606d] hover:text-[#001222]'"
          @click="switchRole('student')"
        >
          {{ t('common.student') }}
        </button>
        <button
          type="button"
          class="rounded-[4px] py-2 text-sm font-semibold transition-colors cursor-pointer"
          :class="role === 'teacher' ? 'bg-[#001222] text-white' : 'text-[#52606d] hover:text-[#001222]'"
          @click="switchRole('teacher')"
        >
          {{ t('common.teacher') }}
        </button>
      </div>

      <h2 class="text-2xl font-bold tracking-[-0.02em] text-[#001222]">
        {{ headingText }}
      </h2>
      <p class="mt-1 text-sm text-[#52606d] mb-6">
        {{ subText }}
      </p>

      <div
        v-if="store.hasConnectionError.value"
        class="mb-4 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#991b1b]"
      >
        {{ t('dashboard.connError') }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div v-if="mode === 'register'">
          <label class="field-label">{{ t('auth.fullName') }}</label>
          <input
            v-model="form.name"
            type="text"
            class="field-input"
            :placeholder="t('auth.fullNamePlaceholder')"
            required
          >
        </div>

        <div v-if="mode === 'register' && role === 'student'" class="grid grid-cols-2 gap-3">
          <div>
            <label class="field-label">{{ t('auth.classLabel') }}</label>
            <select v-model="form.className" class="field-input" required>
              <option v-for="c in CLASS_OPTIONS" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <div>
            <label class="field-label">{{ t('auth.targetJuz') }}</label>
            <input
              v-model.number="form.targetJuz"
              type="number"
              min="1"
              max="30"
              class="field-input tabular"
              required
            >
          </div>
        </div>

        <div>
          <label class="field-label">
            {{ mode === 'reset' && role === 'student' ? t('auth.oldUsername') : t('auth.username') }}
          </label>
          <input
            v-model="form.username"
            type="text"
            autocapitalize="none"
            spellcheck="false"
            class="field-input"
            :placeholder="t('auth.usernamePlaceholder')"
            required
          >
        </div>

        <div v-if="mode === 'reset' && role === 'teacher'">
          <label class="field-label">{{ t('auth.recoveryCode') }}</label>
          <input
            v-model="form.recoveryCode"
            type="text"
            class="field-input"
            :placeholder="t('auth.recoveryPlaceholder')"
            required
          >
        </div>

        <div v-if="mode === 'reset'">
          <label class="field-label">
            {{ role === 'student' ? t('auth.newUsername') : t('auth.newUsernameOpt') }}
          </label>
          <input
            v-model="form.newUsername"
            type="text"
            autocapitalize="none"
            spellcheck="false"
            class="field-input"
            :required="role === 'student'"
          >
        </div>

        <div v-if="role === 'teacher'">
          <label class="field-label">
            {{ mode === 'login' ? t('auth.password') : t('auth.newPassword') }}
          </label>
          <div class="relative">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="field-input pr-20"
              :minlength="mode === 'login' ? 1 : 6"
              required
            >
            <button
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 mono-eyebrow text-[#52606d] hover:text-[#001222] px-1.5 py-1 cursor-pointer"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? t('common.hide') : t('common.show') }}
            </button>
          </div>
        </div>

        <p v-if="errorMsg" class="text-sm font-medium text-[#b91c1c]">
          {{ errorMsg }}
        </p>

        <button type="submit" class="btn-brand w-full !py-3" :disabled="isSubmitting">
          {{
            isSubmitting
              ? t('common.loading')
              : mode === 'login'
                ? t('auth.submitLogin')
                : mode === 'register'
                  ? t('auth.submitRegister')
                  : t('auth.submitReset')
          }}
        </button>
      </form>

      <div class="mt-6 pt-5 border-t border-[#e2e5e8] flex items-center justify-between text-xs font-medium">
        <template v-if="mode === 'login'">
          <button
            type="button"
            class="text-[#52606d] hover:text-[#001222] cursor-pointer"
            @click="switchMode('reset')"
          >
            {{ t('auth.forgotLink') }}
          </button>
          <button
            type="button"
            class="text-[#00a854] hover:underline cursor-pointer"
            @click="switchMode('register')"
          >
            {{ t('auth.registerLink') }}
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            class="text-[#52606d] hover:text-[#001222] inline-flex items-center gap-1 cursor-pointer"
            @click="switchMode('login')"
          >
            <UIcon name="i-lucide-arrow-left" class="h-3.5 w-3.5" />
            {{ t('auth.backToLogin') }}
          </button>
        </template>
      </div>
    </div>
  </div>
</template>
