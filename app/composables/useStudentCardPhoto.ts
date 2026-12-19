// Supabase Storage student ID card photo manager (WebP-first compression + cross-device sync)
// Pengelola foto Kartu Tanda Santri di Supabase Storage (kompresi prioritas WebP + sinkron lintas perangkat)
import type { PhotoUploadResult, Student } from '~/types/serambi'
import { PHOTO_TTL_MS } from '~/data/surah'

export function useStudentCardPhoto() {
  const config = useRuntimeConfig()
  const bucketName = computed(() => String(config.public.supabasePhotoBucket || 'student-photos').trim())

  // Deterministic storage object path per student | Path objek Storage deterministik per santri
  function getStoragePath(studentId: number): string {
    return `santri/${studentId}/avatar.webp`
  }

  // Read optional localStorage cache entry | Baca cache opsional dari localStorage
  function readLocalCache(studentId: number): { url: string, expiresAt: number } | null {
    if (!import.meta.client) return null
    try {
      const raw = window.localStorage.getItem(`foto_${studentId}`)
      if (!raw) return null
      const parsed = JSON.parse(raw) as Record<string, unknown>
      const url = String(parsed.url || '')
      const expiresAt = Number(parsed.exp || parsed.expiresAt || 0)
      if (!url || !url.startsWith('http')) return null
      if (expiresAt && Date.now() >= expiresAt) {
        window.localStorage.removeItem(`foto_${studentId}`)
        return null
      }
      return { url, expiresAt }
    } catch {
      return null
    }
  }

  function writeLocalCache(studentId: number, url: string, expiresAt: number): void {
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(`foto_${studentId}`, JSON.stringify({ url, exp: expiresAt }))
    } catch {
      // Ignore quota/storage errors | Abaikan error kuota penyimpanan
    }
  }

  function clearLocalCache(studentId: number): void {
    if (!import.meta.client) return
    try {
      window.localStorage.removeItem(`foto_${studentId}`)
    } catch {
      // Ignore storage errors | Abaikan error penyimpanan
    }
  }

  // Build public Supabase Storage URL (optionally cache-busted) | Susun URL publik Supabase Storage (opsional cache-bust)
  function getPublicUrl(studentId: number, versionTs?: number): string {
    const supabase = useSupabase()
    const { data } = supabase.storage.from(bucketName.value).getPublicUrl(getStoragePath(studentId))
    if (!data?.publicUrl) return ''
    return versionTs ? `${data.publicUrl}?v=${versionTs}` : data.publicUrl
  }

  // Resolve active photo URL: DB `foto_url` -> local cache -> Storage public URL
  // Tentukan URL foto aktif: kolom DB `foto_url` -> cache lokal -> URL publik Storage
  function resolvePhotoUrl(student: Student | null): string {
    if (!student) return ''
    if (student.photoUrl) {
      if (student.photoExpiresAt && Date.now() >= student.photoExpiresAt) return ''
      return student.photoUrl
    }
    const cached = readLocalCache(student.id)
    if (cached?.url) return cached.url
    return getPublicUrl(student.id)
  }

  function isPhotoExpired(student: Student | null): boolean {
    if (!student) return false
    const exp = student.photoExpiresAt ?? readLocalCache(student.id)?.expiresAt ?? null
    return Boolean(exp && Date.now() >= exp)
  }

  function getPhotoExpiry(student: Student | null): number {
    if (!student) return 0
    const exp = student.photoExpiresAt ?? readLocalCache(student.id)?.expiresAt ?? 0
    return exp && Date.now() < exp ? exp : 0
  }

  // Crop & compress image to square WebP Blob (falling back to JPEG Blob if unsupported)
  // Potong & kompres gambar menjadi Blob WebP persegi (fallback JPEG jika tidak didukung)
  function compressImageToWebpBlob(file: File, size = 320): Promise<{ blob: Blob, contentType: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          if (!ctx) {
            reject(new Error('Canvas context unavailable'))
            return
          }
          const minSide = Math.min(img.width, img.height)
          ctx.drawImage(
            img,
            (img.width - minSide) / 2,
            (img.height - minSide) / 2,
            minSide,
            minSide,
            0,
            0,
            size,
            size,
          )
          canvas.toBlob(
            (webpBlob) => {
              if (webpBlob && webpBlob.type === 'image/webp') {
                resolve({ blob: webpBlob, contentType: 'image/webp' })
                return
              }
              canvas.toBlob(
                (jpegBlob) => {
                  if (jpegBlob) {
                    resolve({ blob: jpegBlob, contentType: 'image/jpeg' })
                  } else {
                    reject(new Error('Failed to encode image'))
                  }
                },
                'image/jpeg',
                0.84,
              )
            },
            'image/webp',
            0.84,
          )
        }
        img.onerror = () => reject(new Error('Invalid image file'))
        img.src = String(reader.result || '')
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  // Optionally sync foto_url & foto_exp to `santri` table (fails silently if columns not added yet)
  // Sinkronisasi opsional foto_url & foto_exp ke tabel `santri` (aman bila kolom belum ditambahkan)
  async function trySyncPhotoColumns(studentId: number, photoUrl: string | null, expiresAt: number | null): Promise<void> {
    try {
      const supabase = useSupabase()
      await supabase
        .from('santri')
        .update({ foto_url: photoUrl, foto_exp: expiresAt })
        .eq('id', studentId)
    } catch {
      // Optional columns may not exist yet | Kolom opsional mungkin belum dibuat
    }
  }

  // Upload compressed WebP photo to Supabase Storage bucket
  // Unggah foto WebP terkompresi ke bucket Supabase Storage
  async function uploadPhoto(studentId: number, file: File): Promise<PhotoUploadResult> {
    if (!file.type.startsWith('image/')) {
      return { ok: false, errorCode: 'invalid_image' }
    }

    let compressed: { blob: Blob, contentType: string }
    try {
      compressed = await compressImageToWebpBlob(file, 320)
    } catch (err) {
      return { ok: false, errorCode: 'invalid_image', errorMessage: err instanceof Error ? err.message : '' }
    }

    const supabase = useSupabase()
    const path = getStoragePath(studentId)
    const { error } = await supabase.storage
      .from(bucketName.value)
      .upload(path, compressed.blob, {
        upsert: true,
        contentType: compressed.contentType,
        cacheControl: '3600',
      })

    if (error) {
      const msg = String(error.message || '')
      const lower = msg.toLowerCase()
      if (lower.includes('bucket') && lower.includes('not found')) {
        return { ok: false, errorCode: 'bucket_missing', errorMessage: msg }
      }
      if (lower.includes('row-level security') || lower.includes('policy') || lower.includes('permission') || lower.includes('unauthorized')) {
        return { ok: false, errorCode: 'permission_denied', errorMessage: msg }
      }
      return { ok: false, errorCode: 'upload_failed', errorMessage: msg }
    }

    const now = Date.now()
    const expiresAt = now + PHOTO_TTL_MS
    const url = getPublicUrl(studentId, now)

    writeLocalCache(studentId, url, expiresAt)
    await trySyncPhotoColumns(studentId, url, expiresAt)

    return { ok: true, url, expiresAt }
  }

  // Remove photo from Supabase Storage and clear optional DB metadata
  // Hapus foto dari Supabase Storage dan bersihkan metadata DB opsional
  async function deletePhoto(studentId: number): Promise<boolean> {
    try {
      const supabase = useSupabase()
      const { error } = await supabase.storage
        .from(bucketName.value)
        .remove([getStoragePath(studentId)])

      if (error) {
        console.error('Failed to delete photo from Storage | Gagal menghapus foto dari Storage:', error)
        return false
      }

      clearLocalCache(studentId)
      await trySyncPhotoColumns(studentId, null, null)
      return true
    } catch (err) {
      console.error('Photo delete error | Error saat menghapus foto:', err)
      return false
    }
  }

  return {
    bucketName,
    getStoragePath,
    getPublicUrl,
    resolvePhotoUrl,
    isPhotoExpired,
    getPhotoExpiry,
    uploadPhoto,
    deletePhoto,
  }
}
