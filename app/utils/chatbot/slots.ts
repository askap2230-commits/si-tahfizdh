// UNIX module 4/6: GUS Frame slot extraction (114 surahs with zero-space + phonetic + fuzzy matching)
// Modul UNIX 4/6: Ekstraksi slot Frame GUS (114 surah dengan pencocokan tanpa spasi + fonetik + fuzzy)
import { SURAH_LIST, type SurahItem } from '~/data/surah'
import type { ClassLevel, UserRole } from '~/types/serambi'
import { stripArabicArticle, toCompact, toPhoneticSkeleton } from './normalize'
import { damerauLevenshtein, jaroWinkler, trigramJaccard } from './similarity'

export interface ExtractedSlots {
  surah: SurahItem | null
  surahConfidence: number
  numbers: number[]
  classLevel: ClassLevel | null
  role: UserRole | null
}

interface IndexedSurah {
  item: SurahItem
  fullSpaced: string
  compact: string
  phonetic: string
  bareCompact: string
  barePhonetic: string
}

// Precompute canonical, compact (no-space), and phonetic representations once
// Pra-hitung bentuk kanonik, tanpa spasi, dan fonetik satu kali untuk performa instan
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

// Generate single words, joined bigrams, and stripped query candidates (handles "surat annas", "an nas", "suratalikhlas")
// Bentuk kandidat satu kata, gabungan bigram, dan query tanpa awalan "surat/surah"
function buildSurahCandidates(normalized: string): string[] {
  const words = normalized.split(' ').filter(Boolean)
  const candidates = new Set<string>()

  const nonMetaWords = words.filter(w => !['surat', 'surah', 'sura', 'ayat', 'berapa', 'nomor', 'cek', 'info', 'tentang', 'jumlah', 'di', 'dalam', 'alquran', 'quran', 'how', 'many', 'verses', 'in'].includes(w))

  for (const w of nonMetaWords) {
    if (w.length >= 3) candidates.add(w)
  }

  for (let i = 0; i < words.length - 1; i++) {
    const pair = `${words[i]}${words[i + 1]}`
    if (pair.length >= 4) candidates.add(pair)
  }

  if (nonMetaWords.length >= 2) {
    candidates.add(nonMetaWords.join(''))
  }

  return Array.from(candidates)
}

// Match best surah from 114 canonical surahs using zero-space, phonetic, Damerau-Levenshtein, Jaro-Winkler & trigram
// Cocokkan surah terbaik dari 114 surah memakai tanpa-spasi, fonetik, Damerau-Levenshtein, Jaro-Winkler & trigram
function matchSurah(normalized: string): { surah: SurahItem | null, confidence: number } {
  const candidates = buildSurahCandidates(normalized)
  if (!candidates.length) return { surah: null, confidence: 0 }

  let bestItem: SurahItem | null = null
  let bestScore = 0

  for (const entry of SURAH_INDEX) {
    // Direct spaced containment check | Cek frasa berspasi langsung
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

      // 1. Exact compact match (e.g. "annas" === "annas", "alfatihah" === "alfatihah")
      if (compactCand === entry.compact || phoneCand === entry.phonetic) {
        const score = 0.98 + entry.compact.length * 0.001
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      // 2. Exact bare match (e.g. "mulk" === "mulk", "baqarah" === "baqarah", "nas" === "nas")
      if (
        (compactCand.length >= 3 && compactCand === entry.bareCompact)
        || (phoneCand.length >= 3 && phoneCand === entry.barePhonetic)
      ) {
        const score = 0.93 + entry.bareCompact.length * 0.001
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      // 3. Substring zero-space match (e.g. "suratalikhlas" -> "alikhlas")
      if (compactCand.length >= 5 && entry.compact.length >= 5 && (compactCand.includes(entry.compact) || entry.compact.includes(compactCand))) {
        const score = 0.87
        if (score > bestScore) {
          bestScore = score
          bestItem = entry.item
        }
        continue
      }

      // 4. Fuzzy match (Damerau-Levenshtein + Jaro-Winkler + Trigram) against phonetic & compact forms
      const targets = [entry.phonetic, entry.barePhonetic]
      for (const target of targets) {
        if (target.length < 4 || phoneCand.length < 4) continue
        const lenDiff = Math.abs(phoneCand.length - target.length)
        if (lenDiff > 2) continue

        const dist = damerauLevenshtein(phoneCand, target)
        const maxDist = Math.max(phoneCand.length, target.length) >= 8 ? 2 : 1
        const jw = jaroWinkler(phoneCand, target)
        const tri = trigramJaccard(phoneCand, target)

        if (dist <= maxDist && (jw >= 0.84 || tri >= 0.45)) {
          const score = Math.min(0.91, Math.max(jw * 0.92, tri * 0.95))
          if (score > bestScore) {
            bestScore = score
            bestItem = entry.item
          }
        }
      }
    }
  }

  return bestScore >= 0.78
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

  let role: UserRole | null = null
  if (/\b(ustadz|ustad|teacher|guru)\b/.test(normalized)) role = 'teacher'
  else if (/\b(santri|student|murid|siswa)\b/.test(normalized)) role = 'student'

  const { surah, confidence } = matchSurah(normalized)

  return {
    surah,
    surahConfidence: confidence,
    numbers,
    classLevel,
    role,
  }
}
