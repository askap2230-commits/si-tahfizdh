// UNIX module 6/8: GUS Frame slot extraction (114 surahs + temporal live/compare/follow-up cues)
// Modul UNIX 6/8: Ekstraksi slot Frame GUS (114 surah + sinyal temporal live/perbandingan/lanjutan)
import { SURAH_LIST, type SurahItem } from '~/data/surah'
import type { ClassLevel, UserRole } from '~/types/serambi'
import { stripArabicArticle, toCompact, toPhoneticSkeleton } from './normalize'
import { damerauLevenshtein, jaroWinkler, trigramJaccard } from './similarity'

export interface ExtractedSlots {
  surah: SurahItem | null
  surahConfidence: number
  numbers: number[]
  classLevel: ClassLevel | null
  classQuery: string | null
  role: UserRole | null
  isLiveQuery: boolean
  isCompareQuery: boolean
  isFollowUpCue: boolean
}

interface IndexedSurah {
  item: SurahItem
  fullSpaced: string
  compact: string
  phonetic: string
  bareCompact: string
  barePhonetic: string
}

const SURAH_INDEX: readonly IndexedSurah[] = SURAH_LIST.map((item) => {
  const fullSpaced = item.name.toLowerCase().replace(/['’`]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
  const bare = stripArabicArticle(fullSpaced)
  return {
    item,
    fullSpaced,
    compact: toCompact(fullSpaced),
    phonetic: toPhoneticSkeleton(fullSpaced),
    bareCompact: toCompact(bare),
    barePhonetic: toPhoneticSkeleton(bare),
  }
})

// Meta tokens excluded when building surah name candidates
const SURAH_META = new Set([
  'surat', 'surah', 'sura', 'ayat', 'berapa', 'nomor', 'cek', 'periksa', 'info', 'tentang',
  'jumlah', 'di', 'dalam', 'alquran', 'quran', 'how', 'many', 'verses', 'in', 'siapa', 'itu',
  'apa', 'ini', 'yang', 'adalah', 'santri', 'ustadz', 'nilai', 'progres', 'peringkat', 'daftar',
  'kelas', 'sebaran', 'semua', 'lulus', 'pending', 'setoran', 'terbaru', 'terakhir', 'saat',
  'sekarang', 'award', 'statistik', 'semester', 'aktif', 'rumus', 'hitung', 'bandingkan',
])

function buildSurahCandidates(normalized: string): string[] {
  const words = normalized.split(' ').filter(Boolean)
  const candidates = new Set<string>()
  const nonMetaWords = words.filter(w => !SURAH_META.has(w))

  for (const w of nonMetaWords) {
    if (w.length >= 3) candidates.add(w)
  }

  for (let i = 0; i < words.length - 1; i++) {
    if (SURAH_META.has(words[i]!) && SURAH_META.has(words[i + 1]!)) continue
    const pair = `${words[i]}${words[i + 1]}`
    if (pair.length >= 4) candidates.add(pair)
  }

  if (nonMetaWords.length >= 2 && nonMetaWords.length <= 3) {
    candidates.add(nonMetaWords.join(''))
  }

  return Array.from(candidates)
}

function matchSurah(normalized: string): { surah: SurahItem | null, confidence: number } {
  const hasExplicitSurahCue = /\b(surat|surah|sura|ayat|verse|verses|juz)\b/.test(normalized)
  const candidates = buildSurahCandidates(normalized)
  if (!candidates.length) return { surah: null, confidence: 0 }

  let bestItem: SurahItem | null = null
  let bestScore = 0

  for (const entry of SURAH_INDEX) {
    if (normalized.includes(entry.fullSpaced)) {
      const score = 1.0 + entry.compact.length * 0.001
      if (score > bestScore) {
        bestScore = score
        bestItem = entry.item
      }
      continue
    }

    for (const rawCand of candidates) {
      const compactCand = toCompact(rawCand).replace(/^(surat|surah|sura)/, '')
      if (compactCand.length < 3) continue
      const phoneCand = toPhoneticSkeleton(compactCand)

      if (compactCand === entry.compact || phoneCand === entry.phonetic) {
        const score = 0.98 + entry.compact.length * 0.001
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      if (
        (hasExplicitSurahCue || entry.bareCompact.length >= 5)
        && ((compactCand.length >= 3 && compactCand === entry.bareCompact)
          || (phoneCand.length >= 3 && phoneCand === entry.barePhonetic))
      ) {
        const score = 0.93 + entry.bareCompact.length * 0.001
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      if (compactCand.length >= 5 && entry.compact.length >= 5 && (compactCand.includes(entry.compact) || entry.compact.includes(compactCand))) {
        const score = 0.87
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      const targets = hasExplicitSurahCue ? [entry.phonetic, entry.barePhonetic] : [entry.phonetic]
      for (const target of targets) {
        if (target.length < 4 || phoneCand.length < 4) continue
        if (Math.abs(phoneCand.length - target.length) > 2) continue
        if (phoneCand[0] !== target[0]) continue

        const dist = damerauLevenshtein(phoneCand, target)
        const maxDist = Math.max(phoneCand.length, target.length) >= 8 ? 2 : 1
        const jw = jaroWinkler(phoneCand, target)
        const tri = trigramJaccard(phoneCand, target)

        if (dist <= maxDist && (jw >= 0.86 || tri >= 0.5)) {
          const score = Math.min(0.91, Math.max(jw * 0.92, tri * 0.95))
          if (score > bestScore) {
            bestScore = score
            bestItem = entry.item
          }
        }
      }
    }
  }

  return bestScore >= 0.8
    ? { surah: bestItem, confidence: Math.min(1, bestScore) }
    : { surah: null, confidence: 0 }
}

// Extract structured slots from raw + normalized text | Ekstrak slot terstruktur dari teks mentah + normal
export function extractSlots(rawInput: string, normalized: string): ExtractedSlots {
  const numbers = (rawInput.match(/\b\d{1,3}(?:\.\d+)?\b/g) || [])
    .map(Number)
    .filter(n => Number.isFinite(n) && n >= 0 && n <= 100)

  let classLevel: ClassLevel | null = null
  if (/\b(kelas\s*)?(vii|7)\b/i.test(rawInput)) classLevel = 'VII'
  else if (/\b(kelas\s*)?(viii|8)\b/i.test(rawInput)) classLevel = 'VIII'
  else if (/\b(kelas\s*)?(ix|9)\b/i.test(rawInput)) classLevel = 'IX'

  // Flexible class query supporting ANY Supabase class format (e.g. "3A", "4B", "VII", "VIII", "IX", "10A")
  // Query kelas fleksibel untuk SEMUA format kelas di Supabase (misal "3A", "4B", "VII", "VIII", "IX", "10A")
  let classQuery: string | null = classLevel
  if (!classQuery) {
    const klsMatch = rawInput.match(/\bkelas\s+([a-z0-9]{1,5})\b/i)
      || rawInput.match(/\b(\d{1,2}[a-z])\b/i)
      || rawInput.match(/\b(x|xi|xii)\b/i)
    if (klsMatch && klsMatch[1]) {
      classQuery = klsMatch[1].toUpperCase()
    }
  }

  let role: UserRole | null = null
  if (/\b(ustadz|teacher)\b/.test(normalized)) role = 'teacher'
  else if (/\b(santri|student)\b/.test(normalized)) role = 'student'

  const isLiveQuery = /\b(saat ini|sekarang|teratas|terbaru|terakhir|live|hari ini|daftar|semua|siapa|berapa banyak|current|now|latest|recent|today|list|top|who)\b/.test(normalized)
  const isCompareQuery = /\b(bandingkan|compare|versus|vs)\b/.test(normalized)
  const isFollowUpCue = /^(kalau|klo|terus|trus|nah|jadi|berarti|misalnya|contohnya|termasuk|what about|how about|and|then)\b/.test(normalized)

  const { surah, confidence } = matchSurah(normalized)

  return {
    surah,
    surahConfidence: confidence,
    numbers,
    classLevel,
    classQuery,
    role,
    isLiveQuery,
    isCompareQuery,
    isFollowUpCue,
  }
}
