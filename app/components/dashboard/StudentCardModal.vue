<script setup lang="ts">
// Digital student ID card modal with 1-year tokenized WebP photo
// Modal Kartu Tanda Santri digital dengan foto WebP bertoken masa berlaku 1 tahun
import type { Student } from '~/types/serambi'
import { formatDisplayDate } from '~/utils/tahfizh'

const props = defineProps<{
  open: boolean
  student: Student | null
}>()

const emit = defineEmits<{ close: [] }>()

const photo = useStudentCardPhoto()
const { showToast } = useAppToast()
const { locale, t } = useI18n()

const currentPhoto = ref('')
const expired = ref(false)
const expiryTs = ref(0)
const fileInput = ref<HTMLInputElement | null>(null)

function syncPhoto() {
  if (!props.student) return
  expired.value = photo.isExpired(props.student.id)
  currentPhoto.value = photo.getPhoto(props.student.id)
  expiryTs.value = photo.getExpiry(props.student.id)
}

watch(() => [props.open, props.student?.id], () => {
  if (props.open) syncPhoto()
}, { immediate: true })

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || !props.student) return

  try {
    const webpDataUrl = await photo.compressImageToWebp(file, 320)
    const ok = photo.savePhoto(props.student.id, webpDataUrl)
    if (ok) {
      syncPhoto()
      showToast(t('dashboard.cardPhotoSaved'), 'success')
    } else {
      showToast(t('dashboard.cardPhotoFailed'), 'danger')
    }
  } catch {
    showToast(t('dashboard.cardPhotoInvalid'), 'danger')
  } finally {
    input.value = ''
  }
}

const initials = computed(() => (props.student?.name || '?').trim().charAt(0).toUpperCase())
const shortId = computed(() => props.student ? String(props.student.id).slice(-6) : '000000')
</script>

<template>
  <div
    v-if="open && student"
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#001222]/70 p-4"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-[440px] rounded-[8px] border border-[#e2e5e8] bg-white p-6">
      <div class="flex items-center justify-between mb-5">
        <span class="mono-eyebrow text-[#52606d]">{{ t('dashboard.cardHeader') }}</span>
        <button
          type="button"
          class="p-1.5 rounded-[6px] text-[#52606d] hover:bg-[#f6f5f4] cursor-pointer"
          :aria-label="t('common.close')"
          @click="emit('close')"
        >
          <UIcon name="i-lucide-x" class="h-4 w-4" />
        </button>
      </div>

      <div class="relative rounded-[8px] bg-[#001222] text-white p-5 sm:p-6 border border-[#001222] overflow-hidden">
        <div class="absolute inset-x-0 top-0 h-1 bg-[#00d16a]" />

        <div class="flex items-center justify-between mb-5">
          <span class="mono-eyebrow text-[#00d16a]">{{ t('common.locationHero') }}</span>
          <span class="mono-eyebrow text-white/50">WEBP</span>
        </div>

        <div class="flex items-center gap-4">
          <div class="h-24 w-20 shrink-0 overflow-hidden rounded-[6px] border border-[#00d16a]/70 bg-[#0a2239] grid place-items-center">
            <img
              v-if="currentPhoto"
              :src="currentPhoto"
              :alt="student.name"
              width="80"
              height="96"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover"
            >
            <span v-else class="text-3xl font-bold text-[#00d16a]">{{ initials }}</span>
          </div>

          <div class="min-w-0 flex-1">
            <h3 class="text-xl font-bold leading-tight truncate">{{ student.name }}</h3>
            <div class="mt-2.5 flex flex-wrap gap-3 text-xs text-white/75">
              <span>{{ t('dashboard.colClass') }} <strong class="text-white">{{ student.className }}</strong></span>
              <span>{{ t('dashboard.colTargetJuz') }} <strong class="text-white">{{ student.targetJuz }}</strong></span>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-white/12 flex items-end justify-between">
          <div>
            <div class="mono-eyebrow text-white/45">{{ t('dashboard.cardIdLabel') }}</div>
            <div class="text-base font-bold tabular tracking-wider">{{ shortId }}</div>
          </div>
          <span class="font-[var(--font-arabic)] text-lg text-[#00d16a]/90">سَرَامْبِي</span>
        </div>
      </div>

      <div class="mt-5 text-center space-y-2.5">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="hidden"
          @change="handleFileChange"
        >
        <button
          type="button"
          class="btn-outline-light"
          @click="fileInput?.click()"
        >
          <UIcon name="i-lucide-camera" class="h-4 w-4" />
          <span>{{ currentPhoto ? t('dashboard.cardUploadReplace') : t('dashboard.cardUploadAdd') }}</span>
        </button>

        <p class="text-xs" :class="expired ? 'text-[#b91c1c]' : 'text-[#52606d]'">
          <template v-if="expired">
            {{ t('dashboard.cardExpiredMsg') }}
          </template>
          <template v-else-if="expiryTs">
            {{ t('dashboard.cardValidUntil', { date: formatDisplayDate(expiryTs, locale) }) }}
          </template>
          <template v-else>
            {{ t('dashboard.cardDefaultHint') }}
          </template>
        </p>
      </div>
    </div>
  </div>
</template>
