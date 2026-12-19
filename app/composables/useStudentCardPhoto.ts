// Local student ID card photo storage with 1-year token expiry and WebP-first compression
// Penyimpanan foto Kartu Tanda Santri lokal bertoken 1 tahun dengan kompresi prioritas WebP
import type { PhotoToken } from '~/types/serambi'
import { PHOTO_TTL_MS } from '~/data/surah'

export function useStudentCardPhoto() {
  // Read photo token and auto-migrate legacy key format (`{ d, iat, exp }` or raw data URL)
  // Baca token foto dan migrasi otomatis format lama (`{ d, iat, exp }` atau data URL biasa)
  function readToken(id: number): PhotoToken | null {
    if (!import.meta.client) return null
    try {
      const raw = window.localStorage.getItem(`foto_${id}`)
      if (!raw) return null

      let parsed: Record<string, unknown> | null = null
      try {
        parsed = JSON.parse(raw) as Record<string, unknown>
      } catch {
        parsed = null
      }

      if (!parsed || typeof parsed !== 'object') {
        const now = Date.now()
        const migrated: PhotoToken = { dataUrl: raw, issuedAt: now, expiresAt: now + PHOTO_TTL_MS }
        window.localStorage.setItem(`foto_${id}`, JSON.stringify({ d: raw, iat: now, exp: migrated.expiresAt }))
        return migrated
      }

      const dataUrl = String(parsed.dataUrl || parsed.d || '')
      const issuedAt = Number(parsed.issuedAt || parsed.iat || Date.now())
      const expiresAt = Number(parsed.expiresAt || parsed.exp || issuedAt + PHOTO_TTL_MS)
      if (!dataUrl) return null

      return { dataUrl, issuedAt, expiresAt }
    } catch {
      return null
    }
  }

  function getPhoto(id: number): string {
    const token = readToken(id)
    if (!token) return ''
    if (Date.now() >= token.expiresAt) {
      if (import.meta.client) {
        try {
          window.localStorage.removeItem(`foto_${id}`)
        } catch {
          // Ignore storage error | Abaikan error penyimpanan
        }
      }
      return ''
    }
    return token.dataUrl
  }

  function isExpired(id: number): boolean {
    const token = readToken(id)
    return Boolean(token && Date.now() >= token.expiresAt)
  }

  function getExpiry(id: number): number {
    const token = readToken(id)
    return token && Date.now() < token.expiresAt ? token.expiresAt : 0
  }

  // Save token using compact legacy-compatible keys (`d`, `iat`, `exp`)
  // Simpan token dengan kunci ringkas kompatibel format lama (`d`, `iat`, `exp`)
  function savePhoto(id: number, dataUrl: string): boolean {
    if (!import.meta.client) return false
    try {
      const now = Date.now()
      window.localStorage.setItem(`foto_${id}`, JSON.stringify({
        d: dataUrl,
        iat: now,
        exp: now + PHOTO_TTL_MS,
      }))
      return true
    } catch {
      return false
    }
  }

  // Crop & compress image to square WebP (falling back to JPEG if unsupported)
  // Potong & kompres gambar menjadi WebP persegi (fallback JPEG jika tidak didukung)
  function compressImageToWebp(file: File, size = 320): Promise<string> {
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
          const webpUrl = canvas.toDataURL('image/webp', 0.84)
          resolve(webpUrl.startsWith('data:image/webp') ? webpUrl : canvas.toDataURL('image/jpeg', 0.84))
        }
        img.onerror = () => reject(new Error('Invalid image file'))
        img.src = String(reader.result || '')
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  return {
    getPhoto,
    isExpired,
    getExpiry,
    savePhoto,
    compressImageToWebp,
  }
}
