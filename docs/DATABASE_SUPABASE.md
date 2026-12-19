# Skema Database Supabase & Pemetaan Model English

Aplikasi v2.1 mempertahankan **kompatibilitas 100%** dengan 5 tabel Supabase yang sudah ada. Seluruh pemetaan dilakukan di **`app/utils/supabaseMapper.ts`**.

## 1. Pemetaan Kolom (`santri` ↔ `Student`)

| Kolom Supabase | Model TypeScript (`Student`) | Keterangan |
| :--- | :--- | :--- |
| `id` | `id` | ID unik (timestamp ms) |
| `nama` | `name` | Nama lengkap santri |
| `user_name` | `username` | Username huruf kecil |
| `kelas` | `className` | `VII`, `VIII`, `IX` |
| `juz` | `targetJuz` | Target juz (1–30) |
| `naik` | `promotionStatus` | `''`/`'ajuan'`/`'setuju'`/`'tolak'` ↔ `''`/`'pending'`/`'approved'`/`'rejected'` |
| `cat` | `teacherNote` | Catatan penolakan ustadz |
| `aju` | `promotionMeta` | `{ kirim, baca, putus }` ↔ `{ submittedAt, readAt, decidedAt }` |
| `notif` | `notification` | Notifikasi aktif untuk santri |

## 2. Pemetaan Kolom (`ustadz` ↔ `Teacher`)

| Kolom Supabase | Model TypeScript (`Teacher`) |
| :--- | :--- |
| `user_name` | `username` |
| `password` | `password` |
| `nama` | `name` |

## 3. Pemetaan Kolom (`setoran` ↔ `Recitation`)

| Kolom Supabase | Model TypeScript (`Recitation`) |
| :--- | :--- |
| `id` | `id` |
| `santri_id` | `studentId` |
| `surah` | `surah` |
| `dari` | `startVerse` |
| `sampai` | `endVerse` |
| `jenis` | `type` (`Ziyadah` / `Murajaah`) |
| `k` | `fluency` |
| `t` | `tajweed` |
| `m` | `makhraj` |
| `tgl` | `date` |

## 4. Tabel Lainnya

- **`award`**: `id` (`1`), `santri_id` → `awardStudentId`
- **`pengaturan`**: `id` (`1`), `semester_aktif` → `settings.activeSemester`

## 5. Keamanan Produksi

- Gunakan hanya *publishable / anon key* pada `NUXT_PUBLIC_SUPABASE_ANON_KEY`. Jangan pernah memakai *service role key* di frontend.
- Ganti `NUXT_PUBLIC_RECOVERY_CODE` di Environment Variables Cloudflare Pages.
