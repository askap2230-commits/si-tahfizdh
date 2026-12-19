// Complete 114-surah metadata and app constants | Metadata lengkap 114 surah dan konstanta aplikasi
import type { ClassLevel } from '~/types/serambi'

export interface SurahItem {
  index: number
  name: string
  verseCount: number
}

// Available class levels | Pilihan tingkat kelas yang tersedia
export const CLASS_OPTIONS: readonly ClassLevel[] = ['VII', 'VIII', 'IX']

// Canonical list of 114 surah names matching existing Supabase records
// Daftar resmi 114 nama surah sesuai data Supabase yang sudah ada
export const SURAH_NAMES: readonly string[] = [
  'Al-Fatihah', 'Al-Baqarah', 'Ali Imran', 'An-Nisa', "Al-Ma'idah", "Al-An'am", "Al-A'raf", 'Al-Anfal',
  'At-Taubah', 'Yunus', 'Hud', 'Yusuf', "Ar-Ra'd", 'Ibrahim', 'Al-Hijr', 'An-Nahl',
  'Al-Isra', 'Al-Kahfi', 'Maryam', 'Taha', 'Al-Anbiya', 'Al-Hajj', "Al-Mu'minun", 'An-Nur',
  'Al-Furqan', "Asy-Syu'ara", 'An-Naml', 'Al-Qashash', 'Al-Ankabut', 'Ar-Rum', 'Luqman', 'As-Sajdah',
  'Al-Ahzab', "Saba'", 'Fathir', 'Yasin', 'Ash-Shaffat', 'Shad', 'Az-Zumar', 'Ghafir',
  'Fushshilat', 'Asy-Syura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jatsiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath',
  'Al-Hujurat', 'Qaf', 'Adz-Dzariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', "Al-Waqi'ah",
  'Al-Hadid', 'Al-Mujadilah', 'Al-Hasyr', 'Al-Mumtahanah', 'Ash-Shaff', "Al-Jumu'ah", 'Al-Munafiqun', 'At-Taghabun',
  'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', "Al-Ma'arij", 'Nuh', 'Al-Jinn',
  'Al-Muzzammil', 'Al-Muddatstsir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', "An-Naba'", "An-Nazi'at", 'Abasa',
  'At-Takwir', 'Al-Infithar', 'Al-Muthaffifin', 'Al-Insyiqaq', 'Al-Buruj', 'At-Tariq', "Al-A'la", 'Al-Ghasyiyah',
  'Al-Fajr', 'Al-Balad', 'Asy-Syams', 'Al-Lail', 'Ad-Dhuha', 'Asy-Syarh', 'At-Tin', "Al-'Alaq",
  'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', "Al-'Adiyat", "Al-Qari'ah", 'At-Takatsur', "Al-'Ashr", 'Al-Humazah',
  'Al-Fil', 'Quraisy', "Al-Ma'un", 'Al-Kautsar', 'Al-Kafirun', 'An-Nashr', 'Al-Lahab', 'Al-Ikhlas',
  'Al-Falaq', 'An-Nas',
]

// Exact verse counts per surah (114 entries) | Jumlah ayat akurat untuk tiap surah (114 entri)
export const SURAH_VERSE_COUNTS: readonly number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128,
  111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30,
  73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29,
  18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18,
  12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19,
  5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4,
  5, 6,
]

// Combined surah list for dropdown selectors | Gabungan daftar surah untuk dropdown input
export const SURAH_LIST: readonly SurahItem[] = SURAH_NAMES.map((name, i) => ({
  index: i + 1,
  name,
  verseCount: SURAH_VERSE_COUNTS[i] ?? 1,
}))

// Get maximum verse count for a given surah name | Ambil jumlah ayat maksimal untuk nama surah tertentu
export function getSurahVerseCount(surahName: string): number {
  const idx = SURAH_NAMES.indexOf(surahName)
  return idx >= 0 ? (SURAH_VERSE_COUNTS[idx] ?? 7) : 7
}

// Keep storage keys backward compatible with legacy data | Pertahankan kunci storage agar kompatibel dengan data lama
export const SESSION_STORAGE_KEY = 'serambi-sess-v3'
export const PHOTO_TTL_MS = 365 * 24 * 60 * 60 * 1000
export const DEFAULT_MIN_SCORE = 75
