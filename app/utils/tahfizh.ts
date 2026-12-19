// Pure calculation & formatting utilities | Utilitas perhitungan & pemformatan murni
import type { Recitation, Student, StudentStats } from '~/types/serambi'

// Calculate rounded average of Fluency, Tajweed, and Makhraj
// Hitung rata-rata terbulat dari Kelancaran, Tajwid, dan Makhraj
export function calculateRecitationAverage(
  item: Pick<Recitation, 'fluency' | 'tajweed' | 'makhraj'>,
): number {
  return Math.round((Number(item.fluency) + Number(item.tajweed) + Number(item.makhraj)) / 3)
}

// Calculate inclusive verse count | Hitung jumlah ayat inklusif
export function calculateVerseCount(
  item: Pick<Recitation, 'startVerse' | 'endVerse'>,
): number {
  return Math.max(0, Number(item.endVerse) - Number(item.startVerse) + 1)
}

// Resolve Arabic predicate label from numeric score | Tentukan label predikat dari skor angka
export function getPredicateLabel(score: number): string {
  if (score >= 90) return 'Mumtaz'
  if (score >= 80) return 'Jayyid jiddan'
  if (score >= 70) return 'Jayyid'
  return 'Maqbul'
}

// Compute aggregated statistics per student | Hitung agregasi statistik per santri
export function computeStudentStats(students: Student[], recitations: Recitation[]): StudentStats[] {
  return students.map((student) => {
    const records = recitations.filter(r => r.studentId === student.id)
    const newVerses = records
      .filter(r => r.type === 'Ziyadah')
      .reduce((acc, r) => acc + calculateVerseCount(r), 0)
    const averageScore = records.length
      ? Math.round(records.reduce((acc, r) => acc + calculateRecitationAverage(r), 0) / records.length)
      : 0

    return {
      ...student,
      newVerses,
      averageScore,
      recitationCount: records.length,
      rankingPoints: averageScore + newVerses / 10,
    }
  })
}

// Compute leaderboard sorted by rankingPoints descending | Hitung papan peringkat urut skor tertinggi
export function computeRanking(students: Student[], recitations: Recitation[]): StudentStats[] {
  return computeStudentStats(students, recitations)
    .filter(s => s.recitationCount > 0)
    .sort((a, b) => b.rankingPoints - a.rankingPoints)
}

// Format timestamp to YYYY-MM-DD | Format timestamp menjadi YYYY-MM-DD
export function formatIsoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

// Format timestamp using active locale tag | Format timestamp sesuai locale aktif
export function formatDisplayDate(ms: number, locale = 'id'): string {
  const tag = locale === 'en' ? 'en-US' : 'id-ID'
  return new Date(ms).toLocaleDateString(tag, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Format date and time using active locale tag | Format tanggal dan waktu sesuai locale aktif
export function formatDisplayDateTime(ms: number, locale = 'id'): string {
  const tag = locale === 'en' ? 'en-US' : 'id-ID'
  return new Date(ms).toLocaleString(tag, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

// Extract first word of a full name | Ambil kata pertama dari nama lengkap
export function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName
}

// Validate lowercase username pattern | Validasi pola nama pengguna huruf kecil
export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_.]{3,}$/.test(username)
}
