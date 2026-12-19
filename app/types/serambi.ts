// Core TypeScript domain models (pure English syntax) | Model domain TypeScript inti (sintaks English murni)

export type UserRole = 'student' | 'teacher'
export type RecitationType = 'Ziyadah' | 'Murajaah'
export type PromotionStatus = '' | 'pending' | 'approved' | 'rejected'
export type ClassLevel = 'VII' | 'VIII' | 'IX'

export interface PromotionMeta {
  submittedAt: number
  readAt: number | null
  decidedAt: number | null
}

export interface Student {
  id: number
  name: string
  username: string
  className: string
  targetJuz: number
  promotionStatus: PromotionStatus
  teacherNote: string
  promotionMeta: PromotionMeta | null
  notification: string
  // Optional Supabase Storage photo metadata (safe even if DB columns are not added yet)
  // Metadata foto Supabase Storage opsional (aman walau kolom DB belum ditambahkan)
  photoUrl?: string
  photoExpiresAt?: number | null
}

export interface Teacher {
  username: string
  password: string
  name: string
}

export interface Recitation {
  id: number
  studentId: number
  surah: string
  startVerse: number
  endVerse: number
  type: RecitationType
  fluency: number
  tajweed: number
  makhraj: number
  date: string
}

export interface AppSettings {
  activeSemester?: string
}

export interface StudentStats extends Student {
  newVerses: number
  averageScore: number
  recitationCount: number
  rankingPoints: number
}

export interface AuthSession {
  role: UserRole
  id?: number
  username?: string
}

export interface ToastItem {
  id: number
  message: string
  variant: 'default' | 'success' | 'danger'
}

export interface PhotoUploadResult {
  ok: boolean
  url?: string
  expiresAt?: number
  errorCode?: 'bucket_missing' | 'permission_denied' | 'invalid_image' | 'upload_failed'
  errorMessage?: string
}
