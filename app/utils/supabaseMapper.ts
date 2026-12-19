// Single-source-of-truth adapter between legacy Supabase Indonesian schema and English app models
// Adapter sumber tunggal antara skema Supabase lama (Indonesia) dan model aplikasi English
import type {
  PromotionMeta,
  PromotionStatus,
  Recitation,
  Student,
  Teacher,
} from '~/types/serambi'

// Map database promotion status string to English enum | Petakan status kenaikan DB ke enum English
export function mapDbStatusToModel(raw?: string | null): PromotionStatus {
  if (raw === 'ajuan') return 'pending'
  if (raw === 'setuju') return 'approved'
  if (raw === 'tolak') return 'rejected'
  return ''
}

// Map English enum back to database promotion status string | Petakan enum English kembali ke string DB
export function mapModelStatusToDb(status: PromotionStatus): string {
  if (status === 'pending') return 'ajuan'
  if (status === 'approved') return 'setuju'
  if (status === 'rejected') return 'tolak'
  return ''
}

// Map raw Supabase `santri` row to `Student` | Petakan baris `santri` Supabase ke `Student`
export function mapStudentFromDb(row: Record<string, unknown>): Student {
  const rawMeta = row.aju as Record<string, unknown> | null | undefined
  const promotionMeta: PromotionMeta | null = rawMeta
    ? {
        submittedAt: Number(rawMeta.kirim || Date.now()),
        readAt: rawMeta.baca ? Number(rawMeta.baca) : null,
        decidedAt: rawMeta.putus ? Number(rawMeta.putus) : null,
      }
    : null

  return {
    id: Number(row.id),
    name: String(row.nama || ''),
    username: String(row.user_name || ''),
    className: String(row.kelas || 'VII'),
    targetJuz: Number(row.juz || 1),
    promotionStatus: mapDbStatusToModel(row.naik as string | null),
    teacherNote: String(row.cat || ''),
    promotionMeta,
    notification: String(row.notif || ''),
    // Safely read optional foto_url / foto_exp columns when present in DB
    // Baca aman kolom opsional foto_url / foto_exp bila sudah tersedia di DB
    photoUrl: row.foto_url ? String(row.foto_url) : '',
    photoExpiresAt: row.foto_exp ? Number(row.foto_exp) : null,
  }
}

// Map `Student` model back to legacy Supabase `santri` payload (safe without optional foto_* columns)
// Petakan model `Student` ke payload `santri` Supabase (aman tanpa mewajibkan kolom opsional foto_*)
export function mapStudentToDb(student: Student) {
  return {
    id: student.id,
    nama: student.name,
    user_name: student.username,
    kelas: student.className,
    juz: student.targetJuz,
    naik: mapModelStatusToDb(student.promotionStatus),
    cat: student.teacherNote,
    aju: student.promotionMeta
      ? {
          kirim: student.promotionMeta.submittedAt,
          baca: student.promotionMeta.readAt,
          putus: student.promotionMeta.decidedAt,
        }
      : null,
    notif: student.notification,
  }
}

// Map raw Supabase `ustadz` row to `Teacher` | Petakan baris `ustadz` Supabase ke `Teacher`
export function mapTeacherFromDb(row: Record<string, unknown>): Teacher {
  return {
    username: String(row.user_name || ''),
    password: String(row.password || ''),
    name: String(row.nama || ''),
  }
}

// Map `Teacher` model to Supabase `ustadz` payload | Petakan model `Teacher` ke payload `ustadz` Supabase
export function mapTeacherToDb(teacher: Teacher) {
  return {
    user_name: teacher.username,
    password: teacher.password,
    nama: teacher.name,
  }
}

// Map raw Supabase `setoran` row to `Recitation` | Petakan baris `setoran` Supabase ke `Recitation`
export function mapRecitationFromDb(row: Record<string, unknown>): Recitation {
  return {
    id: Number(row.id),
    studentId: Number(row.santri_id),
    surah: String(row.surah || ''),
    startVerse: Number(row.dari || 1),
    endVerse: Number(row.sampai || 1),
    type: row.jenis === 'Murajaah' ? 'Murajaah' : 'Ziyadah',
    fluency: Number(row.k || 0),
    tajweed: Number(row.t || 0),
    makhraj: Number(row.m || 0),
    date: String(row.tgl || ''),
  }
}

// Map `Recitation` model to Supabase `setoran` payload | Petakan model `Recitation` ke payload `setoran` Supabase
export function mapRecitationToDb(rec: Recitation) {
  return {
    id: rec.id,
    santri_id: rec.studentId,
    surah: rec.surah,
    dari: rec.startVerse,
    sampai: rec.endVerse,
    jenis: rec.type,
    k: rec.fluency,
    t: rec.tajweed,
    m: rec.makhraj,
    tgl: rec.date,
  }
}
