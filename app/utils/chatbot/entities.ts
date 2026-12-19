// UNIX module 4/8: Live Database Gazetteer & Entity Linker (students & teachers, ZERO password exposure)
// Modul UNIX 4/8: Gazetteer & Entity Linker Database Live (santri & ustadz, TANPA ekspos password)
import type { Student, StudentStats, Teacher } from '~/types/serambi'
import { toCompact, toPhoneticSkeleton } from './normalize'
import { damerauLevenshtein, jaroWinkler } from './similarity'

export interface EntityMatch<T> {
  entity: T
  score: number
  matchedTerm: string
}

export interface LinkedEntities {
  students: Array<EntityMatch<StudentStats>>
  teachers: Array<EntityMatch<Pick<Teacher, 'name' | 'username'>>>
  isAmbiguousStudent: boolean
  isAmbiguousTeacher: boolean
}

export interface EntityLinkOptions {
  rawInput?: string
  classQuery?: string | null
}

// Generic words that must NEVER trigger a person-name fuzzy match
// Kata umum yang TIDAK BOLEH memicu pencocokan nama orang secara fuzzy
const PERSON_STOPWORDS = new Set([
  'siapa', 'itu', 'ini', 'apa', 'yang', 'dan', 'atau', 'nilai', 'progres', 'target', 'juz',
  'kelas', 'setoran', 'status', 'kenaikan', 'peringkat', 'rank', 'award', 'daftar', 'semua',
  'santri', 'ustadz', 'guru', 'murid', 'siswa', 'admin', 'bot', 'data', 'live', 'saat',
  'sekarang', 'terbaru', 'terakhir', 'teratas', 'bandingkan', 'dengan', 'sama', 'dari',
  'berapa', 'bagaimana', 'tolong', 'cek', 'periksa', 'info', 'profil', 'foto', 'kts',
  'kartu', 'tanda', 'surat', 'surah', 'ayat', 'lulus', 'remedial', 'pending', 'nama',
  'disini', 'sini', 'kamu', 'saya', 'aku', 'kita', 'kami', 'anda', 'bisa', 'mau', 'cari',
  'hasil', 'rata', 'poin', 'jumlah', 'total', 'baru', 'lama', 'ziyadah', 'murajaah',
  'vii', 'viii', 'ix', 'xii',
  'who', 'what', 'list', 'all', 'student', 'students', 'teacher', 'teachers', 'score',
  'progress', 'ranking', 'compare', 'with', 'current', 'now', 'latest', 'info', 'profile',
])

function extractCandidateTerms(normalized: string): { tokens: string[], bigrams: string[] } {
  const words = normalized
    .split(' ')
    .filter(Boolean)
    .filter(w => w.length >= 3 && !PERSON_STOPWORDS.has(w) && !/^\d+[a-z]?$/.test(w))

  const bigrams: string[] = []
  for (let i = 0; i < words.length - 1; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`)
  }

  return { tokens: words, bigrams }
}

// Compute match score between query candidates and a single person name/username
// Hitung skor kecocokan antara kandidat query dan nama/username seseorang
function scorePersonName(
  normalizedQuery: string,
  candidates: { tokens: string[], bigrams: string[] },
  fullName: string,
  username?: string,
): { score: number, matchedTerm: string } {
  const cleanName = fullName.toLowerCase().replace(/['’`]/g, '').replace(/\s+/g, ' ').trim()
  if (!cleanName) return { score: 0, matchedTerm: '' }

  const compactFull = toCompact(cleanName)
  const phoneFull = toPhoneticSkeleton(cleanName)
  const nameTokens = cleanName.split(' ').filter(t => t.length >= 2)
  const cleanUser = (username || '').toLowerCase().trim()

  // 1. Exact full name phrase inside query (highest confidence)
  if (cleanName.length >= 3 && normalizedQuery.includes(cleanName)) {
    return { score: 1.0, matchedTerm: fullName }
  }

  // 2. Exact username token match
  if (cleanUser && cleanUser.length >= 3 && candidates.tokens.includes(cleanUser)) {
    return { score: 0.97, matchedTerm: fullName }
  }

  // 3. Exact bigram match against full name or compact name
  for (const bg of candidates.bigrams) {
    const compactBg = toCompact(bg)
    if (compactBg === compactFull) return { score: 0.98, matchedTerm: fullName }
    if (compactFull.includes(compactBg) && compactBg.length >= 5) {
      return { score: 0.92, matchedTerm: fullName }
    }
  }

  let bestScore = 0
  let bestTerm = ''

  // 4. Token-level exact, phonetic, and strict fuzzy matching against name parts
  for (const cand of candidates.tokens) {
    const phoneCand = toPhoneticSkeleton(cand)

    if (nameTokens.includes(cand)) {
      const score = nameTokens[0] === cand ? 0.95 : 0.91
      if (score > bestScore) {
        bestScore = score
        bestTerm = fullName
      }
      continue
    }

    if (phoneCand.length >= 4 && (phoneCand === phoneFull || nameTokens.some(nt => toPhoneticSkeleton(nt) === phoneCand))) {
      const score = 0.9
      if (score > bestScore) {
        bestScore = score
        bestTerm = fullName
      }
      continue
    }

    for (const nt of nameTokens) {
      if (nt.length < 4 || cand.length < 4) continue
      if (Math.abs(cand.length - nt.length) > 2) continue
      if (cand[0] !== nt[0]) continue

      const dist = damerauLevenshtein(cand, nt)
      const jw = jaroWinkler(cand, nt)
      const maxDist = Math.max(cand.length, nt.length) >= 7 ? 2 : 1

      if (dist <= maxDist && jw >= 0.87) {
        const score = Math.min(0.89, jw * 0.94)
        if (score > bestScore) {
          bestScore = score
          bestTerm = fullName
        }
      }
    }
  }

  return { score: bestScore, matchedTerm: bestTerm }
}

// Link live student & teacher entities with class/ID disambiguation narrowing
// Hubungkan entitas santri & ustadz live dengan penyempitan otomatis berdasarkan kelas/ID
export function linkLiveEntities(
  normalizedQuery: string,
  students: readonly StudentStats[],
  teachers: readonly Teacher[],
  options: EntityLinkOptions = {},
): LinkedEntities {
  const candidates = extractCandidateTerms(normalizedQuery)
  if (!candidates.tokens.length) {
    return { students: [], teachers: [], isAmbiguousStudent: false, isAmbiguousTeacher: false }
  }

  const rawInput = options.rawInput || normalizedQuery
  const normalizedClassQuery = options.classQuery ? options.classQuery.trim().toUpperCase() : null

  let matchedStudents: Array<EntityMatch<StudentStats>> = []
  for (const student of students) {
    const { score, matchedTerm } = scorePersonName(normalizedQuery, candidates, student.name, student.username)
    if (score >= 0.84) {
      matchedStudents.push({ entity: student, score, matchedTerm })
    }
  }

  // Narrow duplicate student names using explicit class ("azka 3a", "azka (Kelas 3A)", "azka vii") or #ID
  // Persempit nama santri yang sama menggunakan kelas ("azka 3a", "azka (Kelas 3A)", "azka vii") atau #ID
  if (matchedStudents.length > 1) {
    const idMatch = rawInput.match(/#(\d+)\b/)
    if (idMatch && idMatch[1]) {
      const targetId = Number(idMatch[1])
      const byId = matchedStudents.filter(m => m.entity.id === targetId)
      if (byId.length === 1) {
        matchedStudents = [{ ...byId[0]!, score: 1.0 }]
      }
    }

    if (matchedStudents.length > 1 && normalizedClassQuery) {
      const byClass = matchedStudents.filter(m => m.entity.className.trim().toUpperCase() === normalizedClassQuery)
      if (byClass.length > 0) {
        matchedStudents = byClass.map(m => ({ ...m, score: Math.min(1.0, m.score + 0.04) }))
      }
    }

    // Fallback check: raw substring match of student's exact class token (handles arbitrary class labels like "Tahfidz 2")
    if (matchedStudents.length > 1 && !normalizedClassQuery) {
      const rawLower = rawInput.toLowerCase()
      const byExactClassToken = matchedStudents.filter((m) => {
        const cls = m.entity.className.trim().toLowerCase()
        if (!cls) return false
        const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(rawLower)
      })
      if (byExactClassToken.length === 1) {
        matchedStudents = [{ ...byExactClassToken[0]!, score: 1.0 }]
      }
    }
  }

  matchedStudents.sort((a, b) => b.score - a.score || b.entity.rankingPoints - a.entity.rankingPoints)

  // Strictly sanitize teachers: NEVER attach password field!
  // Sanitasi ketat data ustadz: JANGAN PERNAH sertakan field password!
  const matchedTeachers: Array<EntityMatch<Pick<Teacher, 'name' | 'username'>>> = []
  for (const teacher of teachers) {
    const { score, matchedTerm } = scorePersonName(normalizedQuery, candidates, teacher.name, teacher.username)
    if (score >= 0.84) {
      matchedTeachers.push({
        entity: { name: teacher.name, username: teacher.username },
        score,
        matchedTerm,
      })
    }
  }
  matchedTeachers.sort((a, b) => b.score - a.score)

  const topS = matchedStudents[0]
  const secondS = matchedStudents[1]
  const isAmbiguousStudent = Boolean(
    topS && secondS
    && Math.abs(topS.score - secondS.score) <= 0.02
    && !/\b(bandingkan|dan|with|and|vs)\b/.test(normalizedQuery),
  )

  const topT = matchedTeachers[0]
  const secondT = matchedTeachers[1]
  const isAmbiguousTeacher = Boolean(topT && secondT && Math.abs(topT.score - secondT.score) <= 0.02)

  return {
    students: matchedStudents.slice(0, 5),
    teachers: matchedTeachers.slice(0, 5),
    isAmbiguousStudent,
    isAmbiguousTeacher,
  }
}

export function getStudentStatsById(statsList: readonly StudentStats[], id: number): StudentStats | null {
  return statsList.find(s => s.id === id) ?? null
}

export function formatStudentNameList(students: readonly Student[]): string {
  return students.map(s => s.name).join(', ')
}
