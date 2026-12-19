// Declarative deterministic chatbot knowledge base (easy to extend by adding new entries)
// Basis pengetahuan chatbot deterministik deklaratif (mudah diekspansi dengan menambah entri baru)

export type ChatbotDynamicHandler =
  | 'live_stats'
  | 'live_ranking'
  | 'live_award'
  | 'live_semester'
  | 'surah_lookup'
  | 'score_calculator'

export interface ChatbotIntent {
  id: string
  // Short title shown in disambiguation chips | Judul singkat untuk chip disambiguasi
  label: { id: string, en: string }
  // Exact phrase bonuses (normalized lowercase) | Bonus kecocokan frasa persis
  phrases: string[]
  // Weighted keywords (higher rank = more specific, ELIZA-style) | Kata kunci berbobot ala ELIZA
  keywords: Array<{ term: string, weight: number }>
  // Static factual bilingual answers | Jawaban faktual statis dua bahasa
  answer: { id: string, en: string }
  // Optional dynamic handler for live store / surah / calculator data | Handler dinamis opsional
  dynamicHandler?: ChatbotDynamicHandler
  // Suggested follow-up intent IDs | ID intent lanjutan yang disarankan
  followUps?: string[]
  // Topic tag shown in UI badge | Tag topik pada badge UI
  tag: { id: string, en: string }
}

// Add new intents below to expand chatbot knowledge without editing UI or engine code
// Tambahkan intent baru di bawah ini untuk memperluas pengetahuan tanpa mengubah UI atau engine
export const CHATBOT_INTENTS: readonly ChatbotIntent[] = [
  {
    id: 'greeting',
    label: { id: 'Sapaan', en: 'Greeting' },
    tag: { id: 'UMUM', en: 'GENERAL' },
    phrases: ['selamat pagi', 'selamat siang', 'selamat sore', 'selamat malam', 'assalamualaikum'],
    keywords: [
      { term: 'halo', weight: 2.2 },
      { term: 'hello', weight: 2.2 },
      { term: 'hey', weight: 1.8 },
    ],
    answer: {
      id: 'Wa’alaikumussalam / halo! Saya asisten lokal Serambi Qur’an (100% deterministik, tanpa AI LLM). Kamu bisa tanya seputar setoran Ziyadah & Murajaah, nilai minimal, foto KTS di Supabase, Hall of Fame, jumlah ayat 114 surah, atau data live pondok.',
      en: 'Hello! I am the local Serambi Qur’an assistant (100% deterministic, zero LLM). Ask me about Ziyadah & Murajaah recitations, passing scores, Supabase ID card photos, Hall of Fame, verse counts for all 114 surahs, or live statistics.',
    },
    followUps: ['about_platform', 'score_formula', 'kts_photo_supabase'],
  },
  {
    id: 'about_bot',
    label: { id: 'Cara kerja asisten ini', en: 'How this assistant works' },
    tag: { id: 'MESIN', en: 'ENGINE' },
    phrases: ['siapa kamu', 'apa kamu ai', 'pakai llm', 'pakai chatgpt', 'who are you', 'are you llm'],
    keywords: [
      { term: 'eliza', weight: 3.0 },
      { term: 'deterministik', weight: 3.0 },
      { term: 'deterministic', weight: 3.0 },
      { term: 'llm', weight: 2.6 },
      { term: 'chatgpt', weight: 2.4 },
      { term: 'robot', weight: 1.8 },
      { term: 'asisten', weight: 1.6 },
      { term: 'assistant', weight: 1.6 },
    ],
    answer: {
      id: 'Saya bukan AI LLM. Saya berjalan 100% lokal di browser memakai arsitektur simbolik deterministik (pencocokan berbobot ala ELIZA, Frame & Slot Filling ala Marvin Minsky/GUS, normalisasi slang & stemming Indonesia, serta fuzzy matching Damerau-Levenshtein). Cepat, hemat, tanpa API key, dan selalu berpegang pada fakta aplikasi.',
      en: 'I am not an LLM. I run 100% locally in your browser using deterministic symbolic AI (ELIZA-style weighted matching, Minsky/GUS Frames & slot filling, Indonesian slang normalization & stemming, plus Damerau-Levenshtein fuzzy matching). Fast, free, zero API keys, and strictly factual.',
    },
    followUps: ['tech_stack', 'about_platform', 'live_stats'],
  },
  {
    id: 'about_platform',
    label: { id: 'Tentang Serambi Qur’an', en: 'About Serambi Qur’an' },
    tag: { id: 'PROFIL', en: 'OVERVIEW' },
    phrases: ['tentang website', 'apa itu serambi', 'fungsi website', 'fitur apa saja', 'about this website'],
    keywords: [
      { term: 'serambi', weight: 2.2 },
      { term: 'pondok', weight: 2.0 },
      { term: 'bogor', weight: 2.0 },
      { term: 'platform', weight: 1.8 },
      { term: 'website', weight: 1.5 },
      { term: 'aplikasi', weight: 1.5 },
      { term: 'fitur', weight: 1.8 },
      { term: 'feature', weight: 1.8 },
      { term: 'about', weight: 1.6 },
    ],
    answer: {
      id: 'Serambi Qur’an – Tahfizh Progress Platform adalah sistem pencatatan setoran, penilaian tahfizh, Kartu Tanda Santri (KTS) digital, pengajuan kenaikan semester, dan Hall of Fame untuk Pondok Serambi Qur’an, Kabupaten Bogor. Tersedia dua peran utama: Portal Santri dan Panel Ustadz.',
      en: 'Serambi Qur’an – Tahfizh Progress Platform tracks recitations, tahfizh evaluations, digital student ID cards, semester promotion requests, and the Hall of Fame for Pondok Serambi Qur’an, Bogor. It supports two roles: Student Portal and Teacher Panel.',
    },
    followUps: ['auth_guide', 'recitation_types', 'live_stats'],
  },
  {
    id: 'auth_guide',
    label: { id: 'Cara daftar & login', en: 'How to register & log in' },
    tag: { id: 'AKUN', en: 'AUTH' },
    phrases: ['cara login', 'cara daftar', 'buat akun', 'lupa password', 'kode pemulihan', 'how to login', 'forgot password'],
    keywords: [
      { term: 'login', weight: 2.4 },
      { term: 'masuk', weight: 1.8 },
      { term: 'daftar', weight: 2.2 },
      { term: 'register', weight: 2.2 },
      { term: 'akun', weight: 2.0 },
      { term: 'account', weight: 2.0 },
      { term: 'password', weight: 2.4 },
      { term: 'pemulihan', weight: 2.5 },
      { term: 'recovery', weight: 2.5 },
      { term: 'lupa', weight: 2.0 },
    ],
    answer: {
      id: 'Klik tombol Masuk di kanan atas (atau buka /login). Santri masuk memakai username terdaftar atau mendaftar baru dengan memilih kelas (VII, VIII, IX) dan target juz (1–30). Ustadz masuk memakai username & password; jika lupa password, gunakan fitur pemulihan dengan kode pemulihan yang dikelola melalui Secret Cloudflare Pages.',
      en: 'Click Sign in at the top right (or visit /login). Students can sign in with their username or register with a class (VII, VIII, IX) and target juz (1–30). Teachers sign in with username & password and can reset access using the recovery code managed via Cloudflare Pages Secrets.',
    },
    followUps: ['roles_overview', 'kts_photo_supabase', 'privacy_security'],
  },
  {
    id: 'roles_overview',
    label: { id: 'Perbedaan Santri & Ustadz', en: 'Student vs Teacher roles' },
    tag: { id: 'PERAN', en: 'ROLES' },
    phrases: ['beda santri dan ustadz', 'akses ustadz', 'akses santri', 'halaman guru', 'portal santri'],
    keywords: [
      { term: 'peran', weight: 2.2 },
      { term: 'role', weight: 2.2 },
      { term: 'ustadz', weight: 1.7 },
      { term: 'teacher', weight: 1.7 },
      { term: 'santri', weight: 1.5 },
      { term: 'student', weight: 1.5 },
      { term: 'dashboard', weight: 1.8 },
      { term: 'panel', weight: 1.6 },
    ],
    answer: {
      id: 'Portal Santri (/dashboard/student) dipakai untuk memantau grafik setoran, melihat nilai & predikat, membuka Kartu Tanda Santri (KTS) digital, mengunggah foto WebP, dan mengajukan kenaikan semester. Panel Ustadz (/dashboard/teacher) dipakai untuk mencatat/edit/hapus setoran, menyetujui atau menolak pengajuan kenaikan, menetapkan penerima Award, dan mengatur semester aktif.',
      en: 'The Student Portal (/dashboard/student) lets students track recitation progress, view scores & predicates, open their digital ID card, upload a WebP photo, and request semester promotion. The Teacher Panel (/dashboard/teacher) manages recitations, promotion approvals/rejections, Award selection, and the active semester.',
    },
    followUps: ['teacher_input', 'promotion_flow', 'kts_photo_supabase'],
  },
  {
    id: 'recitation_types',
    label: { id: 'Ziyadah vs Murajaah', en: 'Ziyadah vs Murajaah' },
    tag: { id: 'SETORAN', en: 'RECITATION' },
    phrases: ['beda ziyadah dan murajaah', 'apa itu ziyadah', 'apa itu murajaah', 'jenis setoran'],
    keywords: [
      { term: 'ziyadah', weight: 3.0 },
      { term: 'murajaah', weight: 3.0 },
      { term: 'murojaah', weight: 2.8 },
      { term: 'hafalan', weight: 1.8 },
      { term: 'setor', weight: 1.8 },
      { term: 'recitation', weight: 1.8 },
    ],
    answer: {
      id: 'Ada 2 jenis setoran: Ziyadah adalah tambahan hafalan ayat baru (dihitung sebagai total ayat baru dan menambah bonus poin peringkat +1 setiap 10 ayat). Murajaah adalah mengulang hafalan lama agar mutqin/kuat (tetap masuk rata-rata nilai dan jumlah setoran).',
      en: 'There are 2 recitation types: Ziyadah adds new memorized verses (counted toward new verses and awards +0.1 ranking points per verse). Murajaah reviews previously memorized verses to strengthen retention (still included in average scores and recitation counts).',
    },
    followUps: ['score_formula', 'hall_of_fame', 'surah_lookup'],
  },
  {
    id: 'score_formula',
    label: { id: 'Cara penilaian & batas lulus', en: 'Scoring & passing grade' },
    tag: { id: 'NILAI', en: 'SCORING' },
    phrases: ['nilai minimal', 'batas lulus', 'cara hitung nilai', 'arti predikat', 'apa itu mumtaz', 'passing score'],
    keywords: [
      { term: 'nilai', weight: 2.3 },
      { term: 'score', weight: 2.3 },
      { term: 'minimal', weight: 2.0 },
      { term: 'lulus', weight: 2.0 },
      { term: 'kelancaran', weight: 2.6 },
      { term: 'fluency', weight: 2.6 },
      { term: 'tajwid', weight: 2.6 },
      { term: 'tajweed', weight: 2.6 },
      { term: 'makhraj', weight: 2.6 },
      { term: 'predikat', weight: 2.5 },
      { term: 'mumtaz', weight: 2.8 },
      { term: 'jayyid', weight: 2.8 },
      { term: 'maqbul', weight: 2.8 },
    ],
    answer: {
      id: 'Nilai setiap setoran adalah rata-rata bulat dari 3 aspek: Kelancaran, Tajwid, dan Makhraj. Batas minimum lulus default adalah 75 (dapat diatur lewat NUXT_PUBLIC_MIN_SCORE). Predikat: 90–100 = Mumtaz, 80–89 = Jayyid jiddan, 70–79 = Jayyid, di bawah 70 = Maqbul. Coba ketik contoh: "hitung nilai 80 85 90".',
      en: 'Each recitation score is the rounded average of 3 pillars: Fluency, Tajweed, and Makhraj. Default minimum passing score is 75 (configurable via NUXT_PUBLIC_MIN_SCORE). Predicates: 90–100 = Mumtaz, 80–89 = Jayyid jiddan, 70–79 = Jayyid, below 70 = Maqbul. Try typing: "score 80 85 90".',
    },
    followUps: ['score_calculator', 'hall_of_fame', 'recitation_types'],
  },
  {
    id: 'score_calculator',
    label: { id: 'Kalkulator nilai setoran', en: 'Recitation score calculator' },
    tag: { id: 'KALKULATOR', en: 'CALCULATOR' },
    dynamicHandler: 'score_calculator',
    phrases: ['hitung nilai', 'hitung rata', 'cek nilai', 'kalkulator nilai', 'calculate score'],
    keywords: [
      { term: 'hitung', weight: 2.6 },
      { term: 'rata', weight: 2.2 },
      { term: 'kalkulator', weight: 2.8 },
      { term: 'calculate', weight: 2.6 },
      { term: 'average', weight: 2.2 },
    ],
    answer: {
      id: 'Kirim 3 angka nilai (Kelancaran, Tajwid, Makhraj), misalnya: "hitung nilai 85 90 88". Saya akan menghitung rata-rata, predikat, dan status kelulusannya secara instan.',
      en: 'Send 3 numeric scores (Fluency, Tajweed, Makhraj), for example: "calculate score 85 90 88". I will instantly return the average, predicate, and pass/fail status.',
    },
    followUps: ['score_formula', 'hall_of_fame'],
  },
  {
    id: 'teacher_input',
    label: { id: 'Cara input setoran (Ustadz)', en: 'Recording recitations (Teacher)' },
    tag: { id: 'USTADZ', en: 'TEACHER' },
    phrases: ['cara tambah setoran', 'input setoran', 'edit setoran', 'hapus setoran', 'record recitation'],
    keywords: [
      { term: 'input', weight: 2.2 },
      { term: 'catat', weight: 2.2 },
      { term: 'tambah', weight: 1.8 },
      { term: 'edit', weight: 1.9 },
      { term: 'hapus', weight: 1.6 },
      { term: 'record', weight: 2.0 },
    ],
    answer: {
      id: 'Di Panel Ustadz (/dashboard/teacher), klik tombol tambah setoran, pilih santri, surah (dari 114 surah resmi lengkap dengan batas ayat otomatis), rentang ayat dari–sampai, jenis (Ziyadah/Murajaah), lalu masukkan nilai Kelancaran, Tajwid, dan Makhraj. Data langsung tersimpan ke Supabase.',
      en: 'In the Teacher Panel (/dashboard/teacher), click add recitation, choose the student, surah (from 114 surahs with automatic verse limits), start–end verse range, type (Ziyadah/Murajaah), and enter Fluency, Tajweed, and Makhraj scores. Records save directly to Supabase.',
    },
    followUps: ['promotion_flow', 'score_formula', 'surah_lookup'],
  },
  {
    id: 'promotion_flow',
    label: { id: 'Pengajuan kenaikan semester', en: 'Semester promotion workflow' },
    tag: { id: 'KENAIKAN', en: 'PROMOTION' },
    phrases: ['kenaikan semester', 'pengajuan naik', 'naik kelas', 'status pengajuan', 'ditolak ustadz', 'semester promotion'],
    keywords: [
      { term: 'naik', weight: 2.6 },
      { term: 'semester', weight: 2.5 },
      { term: 'aju', weight: 2.4 },
      { term: 'promotion', weight: 2.6 },
      { term: 'tolak', weight: 2.0 },
      { term: 'setuju', weight: 2.0 },
      { term: 'approve', weight: 2.2 },
      { term: 'reject', weight: 2.2 },
    ],
    answer: {
      id: 'Alur kenaikan semester memiliki 3 status: Pending (ajuan baru menunggu tinjauan ustadz), Approved (disetujui — status santri naik), atau Rejected (ditolak beserta catatan ustadz agar santri tahu hal yang perlu diperbaiki). Semua riwayat waktu kirim, dibaca, dan keputusan tercatat pada timeline.',
      en: 'Semester promotion has 3 statuses: Pending (awaiting teacher review), Approved (accepted by teacher), or Rejected (declined with a teacher note explaining what to improve). Timestamps for submission, read status, and decision appear on the timeline.',
    },
    followUps: ['live_semester', 'roles_overview'],
  },
  {
    id: 'kts_photo_supabase',
    label: { id: 'Foto KTS & Supabase Storage', en: 'ID card photo & Supabase Storage' },
    tag: { id: 'KTS', en: 'ID CARD' },
    phrases: ['kartu tanda santri', 'upload foto', 'unggah foto', 'hapus foto', 'ganti foto', 'student card', 'supabase storage'],
    keywords: [
      { term: 'kartu', weight: 2.4 },
      { term: 'kts', weight: 3.0 },
      { term: 'foto', weight: 2.6 },
      { term: 'photo', weight: 2.6 },
      { term: 'unggah', weight: 2.2 },
      { term: 'bucket', weight: 2.6 },
      { term: 'storage', weight: 2.4 },
      { term: 'webp', weight: 2.2 },
    ],
    answer: {
      id: 'Foto Kartu Tanda Santri (KTS) dikompresi otomatis di browser menjadi WebP persegi 320×320, lalu diunggah langsung ke Supabase Storage (bucket default: student-photos, path: santri/{id}/avatar.webp) sehingga langsung tampil di semua perangkat. Tersedia juga tombol Hapus foto. Pastikan bucket publik dan kebijakan RLS SQL sudah aktif sesuai docs/DATABASE_SUPABASE.md.',
      en: 'Student ID card photos are auto-compressed in the browser to 320×320 WebP Blobs and uploaded directly to Supabase Storage (default bucket: student-photos, path: santri/{id}/avatar.webp), syncing across all devices. A Delete photo button is included. Make sure the public bucket and RLS SQL policies are enabled per docs/DATABASE_SUPABASE.md.',
    },
    followUps: ['troubleshoot_photo', 'privacy_security'],
  },
  {
    id: 'troubleshoot_photo',
    label: { id: 'Solusi foto gagal diunggah', en: 'Fix failed photo upload' },
    tag: { id: 'BANTUAN', en: 'HELP' },
    phrases: ['foto gagal', 'bucket belum dibuat', 'izin upload ditolak', 'rls ditolak', 'photo upload failed'],
    keywords: [
      { term: 'gagal', weight: 2.2 },
      { term: 'error', weight: 2.0 },
      { term: 'rls', weight: 3.0 },
      { term: 'policy', weight: 2.4 },
      { term: 'permission', weight: 2.4 },
      { term: 'failed', weight: 2.2 },
      { term: 'ditolak', weight: 2.0 },
    ],
    answer: {
      id: 'Jika upload foto gagal: (1) pastikan bucket publik bernama student-photos sudah dibuat di Dashboard Supabase → Storage, (2) jalankan SQL kebijakan RLS (SELECT, INSERT, UPDATE, DELETE) di docs/DATABASE_SUPABASE.md lewat SQL Editor, dan (3) opsional tambahkan kolom foto_url & foto_exp di tabel santri agar cache-busting ?v= tersimpan permanen.',
      en: 'If photo upload fails: (1) verify a public bucket named student-photos exists in Supabase Dashboard → Storage, (2) run the RLS policy SQL (SELECT, INSERT, UPDATE, DELETE) from docs/DATABASE_SUPABASE.md in SQL Editor, and (3) optionally add foto_url & foto_exp columns on table santri for persistent ?v= cache-busting.',
    },
    followUps: ['kts_photo_supabase', 'tech_stack'],
  },
  {
    id: 'hall_of_fame',
    label: { id: 'Hall of Fame & rumus peringkat', en: 'Hall of Fame & ranking formula' },
    tag: { id: 'PERINGKAT', en: 'RANKING' },
    phrases: ['hall of fame', 'cara ranking', 'rumus peringkat', 'poin peringkat', 'santri terbaik', 'penghargaan award'],
    keywords: [
      { term: 'peringkat', weight: 2.8 },
      { term: 'fame', weight: 2.8 },
      { term: 'award', weight: 2.6 },
      { term: 'terbaik', weight: 2.2 },
      { term: 'poin', weight: 2.2 },
      { term: 'ranking', weight: 2.8 },
    ],
    answer: {
      id: 'Hall of Fame mengurutkan santri yang memiliki minimal 1 setoran dengan rumus: Poin Peringkat = Rata-rata Nilai + (Total Ayat Ziyadah / 10). Selain peringkat otomatis, Ustadz juga dapat menetapkan satu penerima Award khusus yang tampil pada banner penghargaan.',
      en: 'The Hall of Fame ranks students with at least 1 recitation using: Ranking Points = Average Score + (Total Ziyadah Verses / 10). Teachers can also manually feature one special Award recipient on the banner.',
    },
    followUps: ['live_ranking', 'live_award', 'score_formula'],
  },
  {
    id: 'live_stats',
    label: { id: 'Statistik data live', en: 'Live platform statistics' },
    tag: { id: 'LIVE DATA', en: 'LIVE DATA' },
    dynamicHandler: 'live_stats',
    phrases: ['jumlah santri', 'berapa santri', 'berapa setoran', 'total setoran', 'statistik sekarang', 'how many students'],
    keywords: [
      { term: 'jumlah', weight: 2.2 },
      { term: 'total', weight: 2.0 },
      { term: 'statistik', weight: 2.4 },
      { term: 'stats', weight: 2.4 },
      { term: 'berapa', weight: 1.4 },
      { term: 'sekarang', weight: 1.5 },
    ],
    answer: {
      id: 'Data live sedang dimuat dari Supabase. Silakan coba lagi sebentar.',
      en: 'Live data is still loading from Supabase. Please try again in a moment.',
    },
    followUps: ['live_ranking', 'live_award', 'live_semester'],
  },
  {
    id: 'live_ranking',
    label: { id: 'Peringkat teratas saat ini', en: 'Current top ranking' },
    tag: { id: 'LIVE DATA', en: 'LIVE DATA' },
    dynamicHandler: 'live_ranking',
    phrases: ['siapa peringkat 1', 'siapa juara', 'top 3', 'siapa teratas', 'who is number 1'],
    keywords: [
      { term: 'peringkat', weight: 2.0 },
      { term: 'teratas', weight: 2.4 },
      { term: 'juara', weight: 2.4 },
      { term: 'top', weight: 2.0 },
      { term: 'siapa', weight: 1.5 },
    ],
    answer: {
      id: 'Belum ada data setoran yang cukup untuk menampilkan peringkat saat ini.',
      en: 'There are not enough recitation records yet to compute the current ranking.',
    },
    followUps: ['hall_of_fame', 'live_award', 'live_stats'],
  },
  {
    id: 'live_award',
    label: { id: 'Penerima Award saat ini', en: 'Current Award recipient' },
    tag: { id: 'LIVE DATA', en: 'LIVE DATA' },
    dynamicHandler: 'live_award',
    phrases: ['siapa award', 'penerima award', 'dapat award', 'award sekarang'],
    keywords: [
      { term: 'award', weight: 2.8 },
      { term: 'penerima', weight: 2.2 },
      { term: 'penghargaan', weight: 2.4 },
    ],
    answer: {
      id: 'Saat ini belum ada penerima Award yang ditetapkan.',
      en: 'No Award recipient has been selected yet.',
    },
    followUps: ['live_ranking', 'hall_of_fame'],
  },
  {
    id: 'live_semester',
    label: { id: 'Semester aktif sekarang', en: 'Active semester' },
    tag: { id: 'LIVE DATA', en: 'LIVE DATA' },
    dynamicHandler: 'live_semester',
    phrases: ['semester aktif', 'semester berapa', 'semester sekarang', 'active semester'],
    keywords: [
      { term: 'semester', weight: 2.6 },
      { term: 'aktif', weight: 2.2 },
      { term: 'active', weight: 2.2 },
    ],
    answer: {
      id: 'Semester aktif belum diatur oleh Ustadz di halaman pengaturan.',
      en: 'The active semester has not been set by a Teacher yet.',
    },
    followUps: ['promotion_flow', 'live_stats'],
  },
  {
    id: 'surah_lookup',
    label: { id: 'Cek jumlah ayat 114 surah', en: '114-surah verse lookup' },
    tag: { id: 'SURAH', en: 'SURAH' },
    dynamicHandler: 'surah_lookup',
    phrases: ['berapa ayat', 'jumlah ayat', 'nomor surah', 'how many verses'],
    keywords: [
      { term: 'surah', weight: 2.6 },
      { term: 'surat', weight: 2.4 },
      { term: 'ayat', weight: 2.6 },
      { term: 'verse', weight: 2.6 },
      { term: 'verses', weight: 2.6 },
    ],
    answer: {
      id: 'Saya punya data lengkap 114 surah Al-Qur’an. Coba sebutkan nama surahnya, misalnya: "berapa ayat surah Al-Mulk?" atau "Al-Kahfi berapa ayat?".',
      en: 'I have the complete 114-surah dataset. Mention any surah name, for example: "how many verses in Al-Mulk?" or "Al-Kahfi".',
    },
    followUps: ['recitation_types', 'score_formula'],
  },
  {
    id: 'language_switch',
    label: { id: 'Cara ganti bahasa ID / EN', en: 'Switch language ID / EN' },
    tag: { id: 'BAHASA', en: 'LANGUAGE' },
    phrases: ['ganti bahasa', 'bahasa inggris', 'bahasa indonesia', 'switch language', 'change language'],
    keywords: [
      { term: 'bahasa', weight: 2.8 },
      { term: 'language', weight: 2.8 },
      { term: 'indonesia', weight: 2.0 },
      { term: 'english', weight: 2.2 },
      { term: 'i18n', weight: 2.6 },
    ],
    answer: {
      id: 'Klik tombol pemilih bahasa (ID | EN) di header atas atau di dashboard. Sistem memakai @nuxtjs/i18n resmi dan menyimpan pilihanmu di cookie serambi_locale sehingga tetap bertahan saat halaman dimuat ulang. Saya juga otomatis menjawab mengikuti bahasa yang aktif.',
      en: 'Click the language switcher (ID | EN) in the top header or dashboard. It uses official @nuxtjs/i18n and saves your choice in the serambi_locale cookie. I also automatically reply in whichever language is active.',
    },
    followUps: ['about_platform', 'tech_stack'],
  },
  {
    id: 'tech_stack',
    label: { id: 'Teknologi & deployment', en: 'Tech stack & deployment' },
    tag: { id: 'TEKNIS', en: 'TECH' },
    phrases: ['teknologi apa', 'pakai framework apa', 'deploy dimana', 'tech stack', 'cloudflare pages'],
    keywords: [
      { term: 'nuxt', weight: 2.8 },
      { term: 'supabase', weight: 2.4 },
      { term: 'cloudflare', weight: 2.8 },
      { term: 'pnpm', weight: 2.8 },
      { term: 'wrangler', weight: 2.6 },
      { term: 'stack', weight: 2.2 },
      { term: 'teknologi', weight: 2.4 },
      { term: 'deploy', weight: 2.4 },
    ],
    answer: {
      id: 'Website dibangun dengan Nuxt 4 (TypeScript strict), @nuxt/ui v4, @nuxtjs/i18n v10, Tailwind CSS v4, ikon Lucide offline, Supabase (database & Storage WebP), pnpm 10.28.0, dan di-deploy ke Cloudflare Pages (Nitro preset cloudflare-pages, output dist).',
      en: 'Built with Nuxt 4 (strict TypeScript), @nuxt/ui v4, @nuxtjs/i18n v10, Tailwind CSS v4, offline Lucide icons, Supabase (database & WebP Storage), pnpm 10.28.0, and deployed to Cloudflare Pages (Nitro cloudflare-pages preset, output dist).',
    },
    followUps: ['about_bot', 'privacy_security'],
  },
  {
    id: 'privacy_security',
    label: { id: 'Privasi & keamanan data', en: 'Privacy & data security' },
    tag: { id: 'KEAMANAN', en: 'SECURITY' },
    phrases: ['apakah aman', 'privasi data', 'data disimpan dimana', 'is it safe'],
    keywords: [
      { term: 'aman', weight: 2.2 },
      { term: 'keamanan', weight: 2.6 },
      { term: 'security', weight: 2.6 },
      { term: 'privasi', weight: 2.6 },
      { term: 'privacy', weight: 2.6 },
      { term: 'secret', weight: 2.2 },
    ],
    answer: {
      id: 'Frontend hanya memakai publishable/anon key Supabase (tidak pernah service_role). Kunci sensitif & kode pemulihan disimpan sebagai Secret terenkripsi di Dashboard Cloudflare Pages. Asisten ini berjalan 100% lokal di browser tanpa mengirim pesan percakapan ke server AI eksternal.',
      en: 'The frontend only uses the Supabase publishable/anon key (never service_role). Sensitive keys & recovery codes live as encrypted Secrets in Cloudflare Dashboard. This assistant runs 100% locally in your browser without sending chat messages to external AI servers.',
    },
    followUps: ['about_bot', 'kts_photo_supabase'],
  },
  {
    id: 'thanks',
    label: { id: 'Terima kasih', en: 'Thanks' },
    tag: { id: 'UMUM', en: 'GENERAL' },
    phrases: ['terima kasih', 'sampai jumpa', 'makasih banyak', 'thank you'],
    keywords: [
      { term: 'terima', weight: 2.0 },
      { term: 'kasih', weight: 2.0 },
      { term: 'thanks', weight: 2.4 },
      { term: 'mantap', weight: 1.8 },
      { term: 'keren', weight: 1.8 },
      { term: 'sip', weight: 1.6 },
      { term: 'oke', weight: 1.2 },
    ],
    answer: {
      id: 'Sama-sama! Kalau ada yang ingin ditanyakan lagi soal setoran, nilai, foto KTS, atau surah Al-Qur’an, tinggal ketik di sini.',
      en: 'You are welcome! If you have any other questions about recitations, scores, ID photos, or surahs, just type here.',
    },
    followUps: ['live_stats', 'surah_lookup', 'kts_photo_supabase'],
  },
]

// Quick starter chips displayed when chat opens | Chip pertanyaan cepat saat chat dibuka
export const CHATBOT_STARTER_IDS: readonly string[] = [
  'about_platform',
  'score_formula',
  'kts_photo_supabase',
  'live_stats',
  'surah_lookup',
]
