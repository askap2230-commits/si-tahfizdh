// Deterministic Indonesian & English NLU utilities: normalization, stemming, fuzzy matching, slot extraction
// Utilitas NLU deterministik Indonesia & Inggris: normalisasi, stemming, fuzzy matching, ekstraksi slot
import { SURAH_LIST, type SurahItem } from '~/data/surah'
import type { ClassLevel, UserRole } from '~/types/serambi'

export interface ExtractedSlots {
  surah: SurahItem | null
  numbers: number[]
  classLevel: ClassLevel | null
  role: UserRole | null
}

// Informal Indonesian chat slang & abbreviation dictionary (inspired by non-formal NLP normalization studies)
// Kamus slang & singkatan chat Indonesia non-formal (terinspirasi studi normalisasi NLP non-formal)
const SLANG_MAP: Readonly<Record<string, string>> = {
  // Question words | Kata tanya
  gmn: 'bagaimana',
  gmna: 'bagaimana',
  gimana: 'bagaimana',
  bgmn: 'bagaimana',
  knp: 'kenapa',
  knpa: 'kenapa',
  napa: 'kenapa',
  brp: 'berapa',
  brpa: 'berapa',
  dmn: 'dimana',
  dimn: 'dimana',
  kpn: 'kapan',
  syp: 'siapa',
  sapa: 'siapa',
  apaan: 'apa',
  ap: 'apa',
  // Pronouns & negations | Kata ganti & negasi
  sy: 'saya',
  gw: 'saya',
  gue: 'saya',
  aku: 'saya',
  ane: 'saya',
  gk: 'tidak',
  gak: 'tidak',
  ga: 'tidak',
  nggak: 'tidak',
  ngga: 'tidak',
  ndak: 'tidak',
  g: 'tidak',
  bkn: 'bukan',
  blm: 'belum',
  udh: 'sudah',
  udah: 'sudah',
  sdh: 'sudah',
  // Connectors & verbs | Kata hubung & kerja
  yg: 'yang',
  utk: 'untuk',
  bwt: 'untuk',
  buat: 'untuk',
  dg: 'dengan',
  dgn: 'dengan',
  sm: 'sama',
  krn: 'karena',
  klo: 'kalau',
  kl: 'kalau',
  kalo: 'kalau',
  tp: 'tetapi',
  tapi: 'tetapi',
  bs: 'bisa',
  blh: 'boleh',
  mo: 'mau',
  pgn: 'ingin',
  pke: 'pakai',
  pake: 'pakai',
  liat: 'lihat',
  lht: 'lihat',
  bikin: 'buat',
  cek: 'periksa',
  pindah: 'ganti',
  ubah: 'ganti',
  tukar: 'ganti',
  hps: 'hapus',
  del: 'hapus',
  apload: 'unggah',
  uplod: 'unggah',
  upload: 'unggah',
  up: 'unggah',
  // Domain abbreviations | Singkatan domain Serambi Qur'an
  kts: 'kartu tanda santri',
  idcard: 'kartu tanda santri',
  ust: 'ustadz',
  ustad: 'ustadz',
  guru: 'ustadz',
  murid: 'santri',
  siswa: 'santri',
  hp: 'perangkat',
  ponsel: 'perangkat',
  laptop: 'perangkat',
  foto: 'foto',
  poto: 'foto',
  gambar: 'foto',
  pic: 'foto',
  pp: 'foto',
  avatar: 'foto',
  profil: 'foto',
  pw: 'password',
  pass: 'password',
  sandi: 'password',
  katasandi: 'password',
  lulus: 'lulus',
  kkm: 'minimal lulus',
  avg: 'rata rata',
  rerata: 'rata rata',
  hof: 'hall of fame',
  rank: 'peringkat',
  ranking: 'peringkat',
  juara: 'peringkat',
  leaderboard: 'peringkat',
  bhs: 'bahasa',
  eng: 'english',
  indo: 'indonesia',
  // Common Indonesian greetings | Sapaan umum
  assalamualaikum: 'halo',
  assalamu: 'halo',
  salam: 'halo',
  hai: 'halo',
  hi: 'halo',
  hello: 'halo',
  hey: 'halo',
  pagi: 'halo',
  siang: 'halo',
  sore: 'halo',
  malam: 'halo',
  makasih: 'terima kasih',
  makasi: 'terima kasih',
  mksh: 'terima kasih',
  thanks: 'terima kasih',
  thx: 'terima kasih',
  tq: 'terima kasih',
}

// Indonesian & English low-signal stopwords | Stopword Indonesia & Inggris
const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'adalah', 'ada', 'pada',
  'ya', 'yah', 'sih', 'dong', 'nih', 'deh', 'kok', 'kan', 'pun', 'juga', 'atau', 'bisa',
  'saya', 'kamu', 'anda', 'kita', 'kami', 'mau', 'ingin', 'tanya', 'tolong', 'mohon', 'dong',
  'kah', 'lah', 'min', 'admin', 'bot', 'kak', 'bang', 'mas', 'mbak', 'nya',
  'the', 'is', 'are', 'to', 'of', 'for', 'in', 'on', 'at', 'a', 'an', 'and', 'or', 'please', 'can', 'i', 'me', 'my',
])

// Case-fold, strip punctuation, and normalize slang/abbreviations
// Case folding, hapus tanda baca, dan normalisasi slang/singkatan
export function normalizeText(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!cleaned) return ''

  const expanded = cleaned
    .split(' ')
    .map(word => SLANG_MAP[word] ?? word)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()

  return expanded
}

// Lightweight Sastrawi-inspired Indonesian stemmer with safe root guard
// Stemmer Indonesia ringan terinspirasi Sastrawi dengan penjaga panjang akar kata
export function stemToken(token: string): string {
  if (token.length <= 4) return token
  let w = token

  // Strip particles & possessive suffixes | Hapus partikel & akhiran kepemilikan
  w = w.replace(/(lah|kah|tah|pun)$/, '')
  if (w.length > 4) {
    w = w.replace(/(nya|ku|mu)$/, '')
  }

  // Strip common prefixes cautiously | Hapus awalan umum secara hati-hati
  if (w.length > 6) {
    if (w.startsWith('peng') && w.length > 7) w = w.slice(4)
    else if (w.startsWith('meng') && w.length > 7) w = w.slice(4)
    else if (w.startsWith('meny') && w.length > 7) w = `s${w.slice(4)}`
    else if (w.startsWith('men') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('mem') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('ber') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('ter') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('per') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('di') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('ke') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('me') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('pe') && w.length > 5) w = w.slice(2)
  }

  // Strip common suffixes | Hapus akhiran umum
  if (w.length > 5) {
    if (w.endsWith('kan') && w.length > 6) w = w.slice(0, -3)
    else if (w.endsWith('an') && w.length > 5) w = w.slice(0, -2)
  }

  return w.length >= 3 ? w : token
}

// Tokenize normalized text into meaningful root tokens | Pecah teks normal menjadi token akar bermakna
export function tokenize(normalized: string, dropStopwords = true): string[] {
  if (!normalized) return []
  return normalized
    .split(' ')
    .filter(Boolean)
    .filter(t => !dropStopwords || !STOPWORDS.has(t))
    .map(stemToken)
}

// Damerau-Levenshtein distance for typo-tolerant matching | Jarak Damerau-Levenshtein untuk toleransi typo
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i]![0] = i
  for (let j = 0; j <= n; j++) dp[0]![j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2]![j - 2]! + cost)
      }
      dp[i]![j] = best
    }
  }
  return dp[m]![n]!
}

// Match token against target keyword with typo tolerance | Cocokkan token dengan kata kunci bertoleransi typo
export function fuzzyTokenMatch(token: string, keyword: string): number {
  if (token === keyword) return 1.0
  if (token.length >= 4 && keyword.length >= 4 && (token.includes(keyword) || keyword.includes(token))) {
    return 0.85
  }
  if (token.length < 4 || keyword.length < 4) return 0
  const maxDist = Math.max(token.length, keyword.length) >= 7 ? 2 : 1
  const dist = damerauLevenshtein(token, keyword)
  if (dist <= maxDist) {
    return dist === 1 ? 0.78 : 0.65
  }
  return 0
}

// Normalize surah name for matching (strip hyphens, apostrophes, leading Al-/An-/As-)
// Normalisasi nama surah untuk pencocokan fleksibel
function cleanSurahName(name: string): string {
  return name.toLowerCase().replace(/['’`]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
}

function stripArabicArticle(name: string): string {
  return name.replace(/^(al|an|ar|as|asy|ash|at|az|ad)\s+/, '').trim()
}

// Extract domain slots from raw user input (GUS Frame-based dialog)
// Ekstrak slot domain dari input pengguna (dialog berbasis Frame GUS)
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

  // Match surah against all 114 canonical surahs | Cocokkan surah dengan 114 surah resmi
  let matchedSurah: SurahItem | null = null
  let bestScore = 0
  const words = normalized.split(' ').filter(Boolean)

  for (const item of SURAH_LIST) {
    const full = cleanSurahName(item.name)
    const bare = stripArabicArticle(full)

    if (normalized.includes(full)) {
      const sc = 10 + full.length
      if (sc > bestScore) {
        bestScore = sc
        matchedSurah = item
      }
      continue
    }

    if (bare.length >= 4 && words.includes(bare)) {
      const sc = 7 + bare.length
      if (sc > bestScore) {
        bestScore = sc
        matchedSurah = item
      }
      continue
    }

    // Fuzzy check for single-word surah mentions (e.g. "baqoroh", "yasin", "mulk")
    // Cek fuzzy untuk penyebutan surah satu kata
    if (bare.length >= 5) {
      for (const w of words) {
        if (w.length >= 5 && damerauLevenshtein(w, bare) <= 1) {
          const sc = 5 + bare.length
          if (sc > bestScore) {
            bestScore = sc
            matchedSurah = item
          }
        }
      }
    }
  }

  return {
    surah: matchedSurah,
    numbers,
    classLevel,
    role,
  }
}
