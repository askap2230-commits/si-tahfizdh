// Central reactive store & Supabase CRUD sync using English domain models
// Store reaktif terpusat & sinkronisasi CRUD Supabase memakai model domain English
import type { AppSettings, Recitation, Student, Teacher } from '~/types/serambi'
import { computeRanking, computeStudentStats } from '~/utils/tahfizh'
import {
  mapRecitationFromDb,
  mapRecitationToDb,
  mapStudentFromDb,
  mapStudentToDb,
  mapTeacherFromDb,
  mapTeacherToDb,
} from '~/utils/supabaseMapper'

export function useSerambiStore() {
  const students = useState<Student[]>('serambi-students', () => [])
  const teachers = useState<Teacher[]>('serambi-teachers', () => [])
  const recitations = useState<Recitation[]>('serambi-recitations', () => [])
  const awardStudentId = useState<number | null>('serambi-award-id', () => null)
  const settings = useState<AppSettings>('serambi-settings', () => ({}))

  const isLoading = useState<boolean>('serambi-loading', () => false)
  const isLoaded = useState<boolean>('serambi-loaded', () => false)
  const savingCount = useState<number>('serambi-saving-count', () => 0)
  const hasConnectionError = useState<boolean>('serambi-conn-error', () => false)

  // Computed derived views | Tampilan data turunan berbasis computed
  const statsList = computed(() => computeStudentStats(students.value, recitations.value))
  const rankingList = computed(() => computeRanking(students.value, recitations.value))
  const awardStudent = computed(() => students.value.find(s => s.id === awardStudentId.value) ?? null)
  const unreadRequestCount = computed(() =>
    students.value.filter(s => s.promotionStatus === 'pending' && !(s.promotionMeta && s.promotionMeta.readAt)).length,
  )

  function getStudentName(id: number): string {
    return students.value.find(s => s.id === id)?.name ?? '–'
  }

  // Update student photo URL in reactive state without reloading all tables
  // Perbarui URL foto santri di state reaktif tanpa memuat ulang seluruh tabel
  function updateStudentPhotoLocal(id: number, photoUrl: string, expiresAt: number | null = null): void {
    const target = students.value.find(s => s.id === id)
    if (!target) return
    target.photoUrl = photoUrl
    target.photoExpiresAt = expiresAt
  }

  // Load all 5 Supabase tables in parallel | Muat seluruh 5 tabel Supabase secara paralel
  async function loadData(): Promise<void> {
    isLoading.value = true
    hasConnectionError.value = false

    try {
      const supabase = useSupabase()
      const [resStudents, resTeachers, resRecitations, resAward, resSettings] = await Promise.all([
        supabase.from('santri').select('*').order('id'),
        supabase.from('ustadz').select('*'),
        supabase.from('setoran').select('*').order('id'),
        supabase.from('award').select('*').eq('id', 1).maybeSingle(),
        supabase.from('pengaturan').select('*').eq('id', 1).maybeSingle(),
      ])

      if (resStudents.error) throw resStudents.error

      if (resStudents.data) {
        students.value = resStudents.data.map(row => mapStudentFromDb(row as Record<string, unknown>))
      }
      if (resTeachers.data) {
        teachers.value = resTeachers.data.map(row => mapTeacherFromDb(row as Record<string, unknown>))
      }
      if (resRecitations.data) {
        recitations.value = resRecitations.data.map(row => mapRecitationFromDb(row as Record<string, unknown>))
      }
      if (resAward.data) {
        awardStudentId.value = resAward.data.santri_id ? Number(resAward.data.santri_id) : null
      }
      if (resSettings.data) {
        settings.value = {
          activeSemester: resSettings.data.semester_aktif ? String(resSettings.data.semester_aktif) : '',
        }
      }

      isLoaded.value = true
    } catch (err) {
      console.error('Failed to load Supabase data | Gagal memuat data Supabase:', err)
      hasConnectionError.value = true
    } finally {
      isLoading.value = false
    }
  }

  // Persist mutable state to Supabase while guarding concurrent refreshes
  // Simpan state ke Supabase sembari mencegah refresh menimpa penyimpanan berjalan
  async function saveAll(): Promise<boolean> {
    savingCount.value++
    let ok = true

    try {
      const supabase = useSupabase()

      if (students.value.length > 0) {
        const { error } = await supabase.from('santri').upsert(students.value.map(mapStudentToDb))
        if (error) {
          ok = false
          console.error('Failed to save students | Gagal simpan santri:', error)
        }
      }

      if (recitations.value.length > 0) {
        const { error } = await supabase.from('setoran').upsert(recitations.value.map(mapRecitationToDb))
        if (error) {
          ok = false
          console.error('Failed to save recitations | Gagal simpan setoran:', error)
        }
      }

      await supabase.from('award').upsert({ id: 1, santri_id: awardStudentId.value })

      if (settings.value.activeSemester) {
        await supabase.from('pengaturan').upsert({
          id: 1,
          semester_aktif: settings.value.activeSemester,
        })
      }
    } catch (err) {
      ok = false
      console.error('System save error | Error sistem saat menyimpan:', err)
    } finally {
      savingCount.value--
    }

    return ok
  }

  // Upsert a single teacher record | Tambah atau perbarui satu data ustadz
  async function upsertTeacher(entry: Teacher): Promise<boolean> {
    try {
      const supabase = useSupabase()
      const { error } = await supabase.from('ustadz').upsert(mapTeacherToDb(entry))
      if (error) {
        console.error('Failed to save teacher | Gagal simpan ustadz:', error)
        return false
      }
      return true
    } catch (err) {
      console.error('Teacher save error | Error simpan ustadz:', err)
      return false
    }
  }

  // Cascade delete a student and their recitations | Hapus santri beserta seluruh setorannya
  async function deleteStudentCascade(id: number): Promise<boolean> {
    try {
      const supabase = useSupabase()
      await supabase.from('setoran').delete().eq('santri_id', id)
      await supabase.from('santri').delete().eq('id', id)
      students.value = students.value.filter(s => s.id !== id)
      recitations.value = recitations.value.filter(r => r.studentId !== id)
      if (awardStudentId.value === id) {
        awardStudentId.value = null
      }
      await saveAll()
      return true
    } catch (err) {
      console.error('Failed to delete student | Gagal menghapus santri:', err)
      return false
    }
  }

  // Refresh data only when no save operation is in progress | Muat ulang data hanya saat tidak ada proses simpan
  async function refreshIfIdle(): Promise<boolean> {
    if (savingCount.value > 0) return false
    const snapshot = JSON.stringify([students.value, recitations.value, awardStudentId.value, settings.value])
    await loadData()
    return snapshot !== JSON.stringify([students.value, recitations.value, awardStudentId.value, settings.value])
  }

  return {
    students,
    teachers,
    recitations,
    awardStudentId,
    settings,
    isLoading,
    isLoaded,
    hasConnectionError,
    statsList,
    rankingList,
    awardStudent,
    unreadRequestCount,
    getStudentName,
    updateStudentPhotoLocal,
    loadData,
    saveAll,
    upsertTeacher,
    deleteStudentCascade,
    refreshIfIdle,
  }
}
