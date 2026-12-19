// Dual-role authentication composable (compatible with legacy sessionStorage format)
// Composable autentikasi dua peran (kompatibel dengan format sessionStorage lama)
import type { AuthSession, Student, Teacher } from '~/types/serambi'
import { SESSION_STORAGE_KEY } from '~/data/surah'

export function useAuth() {
  const session = useState<AuthSession | null>('serambi-session', () => null)
  const store = useSerambiStore()

  const currentStudent = computed<Student | null>(() => {
    if (session.value?.role !== 'student') return null
    return store.students.value.find(s => s.id === session.value?.id) ?? null
  })

  const currentTeacher = computed<Teacher | null>(() => {
    if (session.value?.role !== 'teacher') return null
    return store.teachers.value.find(t => t.username === session.value?.username) ?? null
  })

  const displayName = computed<string>(() => {
    if (!session.value) return ''
    if (session.value.role === 'teacher') return currentTeacher.value?.name || 'Ustadz'
    return currentStudent.value?.name || ''
  })

  // Parse both legacy (`santri`/`ustadz`/`user`) and v2 (`student`/`teacher`/`username`) session payloads
  // Baca payload sesi lama maupun v2 secara kompatibel
  function initSession() {
    if (!import.meta.client) return
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as Record<string, unknown>
      if (parsed.role === 'ustadz' || parsed.role === 'teacher') {
        session.value = {
          role: 'teacher',
          username: String(parsed.username || parsed.user || ''),
        }
      } else if (parsed.role === 'santri' || parsed.role === 'student') {
        session.value = {
          role: 'student',
          id: Number(parsed.id),
        }
      }
    } catch {
      session.value = null
    }
  }

  function setSession(next: AuthSession | null) {
    session.value = next
    if (!import.meta.client) return
    try {
      if (next) {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next))
      } else {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota errors | Abaikan jika penyimpanan tidak tersedia
    }
  }

  function logout() {
    setSession(null)
  }

  return {
    session,
    currentStudent,
    currentTeacher,
    displayName,
    initSession,
    setSession,
    logout,
  }
}
