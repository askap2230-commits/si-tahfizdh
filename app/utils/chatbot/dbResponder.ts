// UNIX module 5/8: Deterministic Live Database Answer Synthesizer (zero hallucination, strict privacy)
// Modul UNIX 5/8: Generator Jawaban Database Live Deterministik (tanpa halusinasi, privasi ketat)
import type { ClassLevel, Recitation, StudentStats, Teacher } from '~/types/serambi'
import { calculateRecitationAverage, getPredicateLabel } from '~/utils/tahfizh'

export interface LiveDbContext {
  isLoaded: boolean
  isLoading: boolean
  hasError: boolean
  students: readonly StudentStats[]
  rankingList: readonly StudentStats[]
  awardStudent: StudentStats | null
  teachers: readonly Pick<Teacher, 'name' | 'username'>[]
  recitations: readonly Recitation[]
  activeSemester?: string
  minScore: number
  lang: 'id' | 'en'
}

// Safely check live store readiness | Periksa kesiapan store live dengan jujur
function notReadyMessage(ctx: LiveDbContext): string | null {
  if (ctx.isLoaded) return null
  if (ctx.hasError) {
    return ctx.lang === 'en'
      ? 'Unable to reach Supabase right now, so live database details are temporarily unavailable. Please refresh the page and try again.'
      : 'Koneksi ke Supabase sedang bermasalah sehingga data live belum bisa dibaca. Coba muat ulang halaman lalu tanya lagi.'
  }
  return ctx.lang === 'en'
    ? 'Live data is still loading from Supabase. Please wait a moment and ask again.'
    : 'Data live masih sedang dimuat dari Supabase. Tunggu sebentar lalu coba tanyakan lagi.'
}

function getRankOf(ctx: LiveDbContext, studentId: number): number | null {
  const idx = ctx.rankingList.findIndex(s => s.id === studentId)
  return idx >= 0 ? idx + 1 : null
}

function getStudentRecitations(ctx: LiveDbContext, studentId: number): Recitation[] {
  return ctx.recitations
    .filter(r => r.studentId === studentId)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id - a.id)
}

function formatPromotionStatus(status: string, isEn: boolean): string {
  if (status === 'approved') return isEn ? 'Approved' : 'Disetujui'
  if (status === 'pending') return isEn ? 'Pending review' : 'Menunggu tinjauan'
  if (status === 'rejected') return isEn ? 'Needs revision' : 'Ditolak (perlu perbaikan)'
  return isEn ? 'None submitted' : 'Belum ada pengajuan'
}

// Detailed profile & progress card for a single live student
// Kartu profil & progres lengkap untuk satu santri live
export function answerStudentProfile(ctx: LiveDbContext, student: StudentStats, focusQuery: string): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const rank = getRankOf(ctx, student.id)
  const recs = getStudentRecitations(ctx, student.id)
  const latest = recs[0]
  const predicate = student.recitationCount > 0 ? getPredicateLabel(student.averageScore) : '-'
  const isAward = ctx.awardStudent?.id === student.id

  // Focused short answer when user specifically asks about latest recitation
  if (latest && /\b(terakhir|terbaru|latest|recent|setoran)\b/.test(focusQuery) && !/\b(siapa|profil|profile)\b/.test(focusQuery)) {
    const avg = calculateRecitationAverage(latest)
    const pred = getPredicateLabel(avg)
    return isEn
      ? `Latest recitation for ${student.name}: ${latest.surah} verses ${latest.startVerse}–${latest.endVerse} (${latest.type}) on ${latest.date}, average score ${avg} (${pred}). Total recorded recitations: ${recs.length}.`
      : `Setoran terbaru ${student.name}: ${latest.surah} ayat ${latest.startVerse}–${latest.endVerse} (${latest.type}) tanggal ${latest.date}, nilai rata-rata ${avg} (${pred}). Total setoran tercatat: ${recs.length}.`
  }

  const lines: string[] = []
  if (isEn) {
    lines.push(`${student.name} is a registered student in Class ${student.className} with Target Juz ${student.targetJuz}${isAward ? ' (current Award recipient)' : ''}.`)
    if (student.recitationCount > 0) {
      lines.push(`• Hall of Fame: ${rank ? `#${rank}` : 'Unranked'} (${student.rankingPoints.toFixed(1)} pts)`)
      lines.push(`• Average score: ${student.averageScore} (${predicate}) — ${student.averageScore >= ctx.minScore ? `Passed ≥ ${ctx.minScore}` : `Below minimum ${ctx.minScore}`}`)
      lines.push(`• Recitations: ${student.recitationCount} total · ${student.newVerses} new Ziyadah verses`)
    }
    else {
      lines.push('• Recitations: No recitation records yet.')
    }
    lines.push(`• Promotion status: ${formatPromotionStatus(student.promotionStatus, true)}`)
    if (latest) {
      const avg = calculateRecitationAverage(latest)
      lines.push(`• Latest: ${latest.surah} ${latest.startVerse}–${latest.endVerse} (${latest.type}, ${latest.date}, score ${avg})`)
    }
  }
  else {
    lines.push(`${student.name} adalah santri terdaftar di Kelas ${student.className} dengan Target Juz ${student.targetJuz}${isAward ? ' (penerima Award saat ini)' : ''}.`)
    if (student.recitationCount > 0) {
      lines.push(`• Peringkat Hall of Fame: ${rank ? `#${rank}` : 'Belum masuk'} (${student.rankingPoints.toFixed(1)} poin)`)
      lines.push(`• Rata-rata nilai: ${student.averageScore} (${predicate}) — ${student.averageScore >= ctx.minScore ? `Lulus ≥ ${ctx.minScore}` : `Di bawah minimal ${ctx.minScore}`}`)
      lines.push(`• Total setoran: ${student.recitationCount} kali · ${student.newVerses} ayat baru (Ziyadah)`)
    }
    else {
      lines.push('• Setoran: Belum ada catatan setoran.')
    }
    lines.push(`• Status kenaikan: ${formatPromotionStatus(student.promotionStatus, false)}`)
    if (latest) {
      const avg = calculateRecitationAverage(latest)
      lines.push(`• Setoran terakhir: ${latest.surah} ayat ${latest.startVerse}–${latest.endVerse} (${latest.type}, ${latest.date}, nilai ${avg})`)
    }
  }

  return lines.join('\n')
}

// Side-by-side comparison for two live students | Perbandingan dua santri live
export function answerStudentComparison(ctx: LiveDbContext, a: StudentStats, b: StudentStats): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const rankA = getRankOf(ctx, a.id)
  const rankB = getRankOf(ctx, b.id)

  const lines = [
    isEn ? `Comparison: ${a.name} vs ${b.name}` : `Perbandingan: ${a.name} vs ${b.name}`,
    `• ${a.name}: ${isEn ? 'Class' : 'Kelas'} ${a.className}, Target Juz ${a.targetJuz}, avg ${a.averageScore}, ${a.newVerses} ${isEn ? 'new verses' : 'ayat baru'}, ${a.rankingPoints.toFixed(1)} pts (${rankA ? `#${rankA}` : '-'})`,
    `• ${b.name}: ${isEn ? 'Class' : 'Kelas'} ${b.className}, Target Juz ${b.targetJuz}, avg ${b.averageScore}, ${b.newVerses} ${isEn ? 'new verses' : 'ayat baru'}, ${b.rankingPoints.toFixed(1)} pts (${rankB ? `#${rankB}` : '-'})`,
  ]

  if (a.rankingPoints !== b.rankingPoints) {
    const leader = a.rankingPoints > b.rankingPoints ? a : b
    const diff = Math.abs(a.rankingPoints - b.rankingPoints).toFixed(1)
    lines.push(
      isEn
        ? `${leader.name} leads by ${diff} ranking points.`
        : `${leader.name} unggul ${diff} poin peringkat.`,
    )
  }
  else {
    lines.push(isEn ? 'Both students currently have identical ranking points.' : 'Keduanya memiliki poin peringkat yang sama saat ini.')
  }

  return lines.join('\n')
}

// Safe public teacher profile (NEVER leaks password) | Profil ustadz publik aman (TANPA password)
export function answerTeacherProfile(ctx: LiveDbContext, teacher: Pick<Teacher, 'name' | 'username'>): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  return ctx.lang === 'en'
    ? `${teacher.name} is a registered teacher (Ustadz) in Serambi Qur’an. Account credentials such as passwords are strictly hidden for security.`
    : `${teacher.name} adalah Ustadz/pengajar terdaftar di Serambi Qur’an. Demi keamanan, data kredensial seperti password tidak pernah ditampilkan.`
}

// List all registered teachers (names only) | Daftar seluruh ustadz terdaftar (hanya nama)
export function answerTeacherList(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  if (!ctx.teachers.length) {
    return isEn ? 'No teachers are currently listed in the database.' : 'Saat ini belum ada data Ustadz yang tercatat di database.'
  }

  const names = ctx.teachers.map((t, i) => `${i + 1}. ${t.name}`).join('\n')
  return isEn
    ? `Registered teachers (${ctx.teachers.length}):\n${names}`
    : `Ustadz terdaftar saat ini (${ctx.teachers.length}):\n${names}`
}

// List students (optionally filtered by class level) | Daftar santri (opsional filter kelas)
export function answerStudentList(ctx: LiveDbContext, classLevel: string | null): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const targetClass = classLevel ? classLevel.toUpperCase() : null
  const filtered = targetClass
    ? ctx.students.filter(s => s.className.trim().toUpperCase() === targetClass)
    : ctx.students

  if (!filtered.length) {
    return classLevel
      ? (isEn ? `No students found in Class ${classLevel}.` : `Belum ada santri terdaftar di Kelas ${classLevel}.`)
      : (isEn ? 'No students are currently registered.' : 'Belum ada santri yang terdaftar saat ini.')
  }

  const shown = filtered.slice(0, 12)
  const lines = shown.map((s, idx) =>
    `${idx + 1}. ${s.name} (${isEn ? 'Class' : 'Kelas'} ${s.className}, Target Juz ${s.targetJuz}${s.recitationCount > 0 ? `, avg ${s.averageScore}` : ''})`,
  )
  const extra = filtered.length > shown.length
    ? (isEn ? `\n…and ${filtered.length - shown.length} more students.` : `\n…dan ${filtered.length - shown.length} santri lainnya.`)
    : ''

  return isEn
    ? `${classLevel ? `Class ${classLevel} students` : 'Registered students'} (${filtered.length}):\n${lines.join('\n')}${extra}`
    : `${classLevel ? `Santri Kelas ${classLevel}` : 'Daftar santri terdaftar'} (${filtered.length}):\n${lines.join('\n')}${extra}`
}

// Class distribution summary | Ringkasan distribusi per kelas
export function answerClassBreakdown(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const levels: ClassLevel[] = ['VII', 'VIII', 'IX']
  const lines = levels.map((lvl) => {
    const group = ctx.students.filter(s => s.className.toUpperCase() === lvl)
    const active = group.filter(s => s.recitationCount > 0)
    const avg = active.length
      ? Math.round(active.reduce((a, b) => a + b.averageScore, 0) / active.length)
      : 0
    return isEn
      ? `• Class ${lvl}: ${group.length} students${active.length ? ` (avg ${avg})` : ''}`
      : `• Kelas ${lvl}: ${group.length} santri${active.length ? ` (rata-rata ${avg})` : ''}`
  })

  return isEn
    ? `Student breakdown by class:\n${lines.join('\n')}`
    : `Sebaran santri per kelas saat ini:\n${lines.join('\n')}`
}

// Passing vs below-minimum summary | Ringkasan santri lulus vs di bawah batas minimal
export function answerPassingSummary(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const active = ctx.students.filter(s => s.recitationCount > 0)
  if (!active.length) {
    return isEn ? 'No recitation scores are recorded yet.' : 'Belum ada nilai setoran yang tercatat.'
  }

  const passed = active.filter(s => s.averageScore >= ctx.minScore)
  const below = active.filter(s => s.averageScore < ctx.minScore)
  const belowNames = below.slice(0, 6).map(s => `${s.name} (${s.averageScore})`).join(', ')

  if (isEn) {
    return `Passing summary (minimum ${ctx.minScore}):\n• Passed: ${passed.length} students\n• Below minimum: ${below.length} students${belowNames ? `\nNeed support: ${belowNames}` : ''}`
  }
  return `Ringkasan kelulusan (minimal ${ctx.minScore}):\n• Lulus: ${passed.length} santri\n• Di bawah minimal: ${below.length} santri${belowNames ? `\nPerlu pendampingan: ${belowNames}` : ''}`
}

// Pending promotion requests list | Daftar pengajuan kenaikan semester yang menunggu
export function answerPendingPromotions(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const pending = ctx.students.filter(s => s.promotionStatus === 'pending')
  if (!pending.length) {
    return isEn
      ? 'There are currently no pending promotion requests.'
      : 'Saat ini tidak ada pengajuan kenaikan semester yang menunggu tinjauan.'
  }

  const lines = pending.slice(0, 10).map((s, i) => `${i + 1}. ${s.name} (${isEn ? 'Class' : 'Kelas'} ${s.className}, Target Juz ${s.targetJuz})`)
  return isEn
    ? `Pending promotion requests (${pending.length}):\n${lines.join('\n')}`
    : `Pengajuan kenaikan menunggu tinjauan (${pending.length}):\n${lines.join('\n')}`
}

// Most recent recitations across all students | Setoran terbaru lintas semua santri
export function answerRecentRecitations(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  if (!ctx.recitations.length) {
    return isEn ? 'No recitations have been recorded yet.' : 'Belum ada catatan setoran saat ini.'
  }

  const nameMap = new Map(ctx.students.map(s => [s.id, s.name]))
  const latest = [...ctx.recitations]
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id - a.id)
    .slice(0, 5)

  const lines = latest.map((r, i) => {
    const avg = calculateRecitationAverage(r)
    const name = nameMap.get(r.studentId) || `#${r.studentId}`
    return `${i + 1}. ${name} — ${r.surah} ${r.startVerse}–${r.endVerse} (${r.type}, avg ${avg}, ${r.date})`
  })

  return isEn
    ? `Latest ${latest.length} recitations:\n${lines.join('\n')}`
    : `${latest.length} setoran terbaru:\n${lines.join('\n')}`
}

// Live Hall of Fame leaderboard | Papan peringkat Hall of Fame live
export function answerLiveRanking(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const top = ctx.rankingList.slice(0, 5)
  if (!top.length) {
    return isEn
      ? 'There are not enough recitation records yet to build the Hall of Fame ranking.'
      : 'Belum ada data setoran yang cukup untuk menampilkan peringkat saat ini.'
  }

  const lines = top.map((s, idx) =>
    `${idx + 1}. ${s.name} (${s.rankingPoints.toFixed(1)} pts · avg ${s.averageScore}, ${s.newVerses} ${isEn ? 'new verses' : 'ayat baru'})`,
  )
  return isEn
    ? `Current Hall of Fame top ${top.length}:\n${lines.join('\n')}`
    : `Peringkat Hall of Fame saat ini (${top.length} teratas):\n${lines.join('\n')}`
}

// Live Award recipient | Penerima Award live
export function answerLiveAward(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  if (!ctx.awardStudent) {
    return isEn ? 'No Award recipient is currently set.' : 'Saat ini belum ada penerima Award yang ditetapkan.'
  }

  const a = ctx.awardStudent
  return isEn
    ? `Current Award recipient: ${a.name} (Class ${a.className}, Target Juz ${a.targetJuz}, avg ${a.averageScore}).`
    : `Penerima Award saat ini: ${a.name} (Kelas ${a.className}, Target Juz ${a.targetJuz}, rata-rata ${a.averageScore}).`
}

// Live platform stats | Statistik data live pondok
export function answerLiveStats(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  const pendingCount = ctx.students.filter(s => s.promotionStatus === 'pending').length
  const totalNewVerses = ctx.students.reduce((sum, s) => sum + s.newVerses, 0)
  const activeSem = ctx.activeSemester || (isEn ? 'not set' : 'belum diatur')

  return isEn
    ? `Live data summary:\n• Students: ${ctx.students.length}\n• Teachers: ${ctx.teachers.length}\n• Recitations: ${ctx.recitations.length} (${totalNewVerses} new Ziyadah verses)\n• Pending promotions: ${pendingCount}\n• Active semester: ${activeSem}`
    : `Ringkasan data live saat ini:\n• Santri terdaftar: ${ctx.students.length}\n• Ustadz terdaftar: ${ctx.teachers.length}\n• Setoran tercatat: ${ctx.recitations.length} (${totalNewVerses} ayat baru Ziyadah)\n• Ajuan kenaikan menunggu: ${pendingCount}\n• Semester aktif: ${activeSem}`
}

// Live active semester | Semester aktif live
export function answerLiveSemester(ctx: LiveDbContext): string {
  const guard = notReadyMessage(ctx)
  if (guard) return guard

  const isEn = ctx.lang === 'en'
  if (!ctx.activeSemester) {
    return isEn
      ? 'The active semester has not been set by a teacher yet.'
      : 'Semester aktif belum diatur oleh Ustadz di halaman pengaturan.'
  }
  return isEn
    ? `The active semester is ${ctx.activeSemester}.`
    : `Semester aktif saat ini adalah ${ctx.activeSemester}.`
}
