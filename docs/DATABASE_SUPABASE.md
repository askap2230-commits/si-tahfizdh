# Skema Database Supabase, Storage Foto KTS & Pemetaan Model English

Aplikasi **v2.3.0** mempertahankan **kompatibilitas 100%** dengan 5 tabel Supabase yang sudah berjalan, dan menambahkan integrasi **Supabase Storage** untuk menyimpan **foto Kartu Tanda Santri (KTS) dalam format WebP** secara lintas perangkat (bukan lagi hanya di `localStorage`).

Seluruh pemetaan kolom dilakukan di **`app/utils/supabaseMapper.ts`**.

---

## 1. Setup Supabase Storage untuk Foto KTS (Wajib — ±2 Menit)

### Langkah 1: Buat Bucket Publik
1. Buka **Dashboard Supabase** proyek kamu → menu **Storage** → klik **New bucket**.
2. Isi konfigurasi berikut:
   - **Name:** `student-photos` *(harus sama dengan `NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET`)*
   - **Public bucket:** **ON** (Aktif)
   - **File size limit (opsional):** `2 MB`
   - **Allowed MIME types (opsional):** `image/webp, image/jpeg`
3. Klik **Save**.

### Langkah 2: Jalankan SQL Kebijakan RLS Storage (Wajib agar bisa upload/hapus)
Buka menu **SQL Editor** → **New query** → tempel SQL berikut → klik **Run**:

```sql
-- Policies for public student ID card photos in bucket `student-photos`
-- Kebijakan akses foto Kartu Tanda Santri di bucket `student-photos`

create policy "Public read student photos"
on storage.objects for select
to public
using (bucket_id = 'student-photos');

create policy "Allow upload student photos"
on storage.objects for insert
to public
with check (bucket_id = 'student-photos');

create policy "Allow replace student photos"
on storage.objects for update
to public
using (bucket_id = 'student-photos')
with check (bucket_id = 'student-photos');

create policy "Allow delete student photos"
on storage.objects for delete
to public
using (bucket_id = 'student-photos');
```

### Langkah 3 (Opsional Sangat Disarankan): Tambah Kolom `foto_url` & `foto_exp`
Aplikasi **tetap berjalan normal** walau langkah ini belum dijalankan (karena URL objek Supabase Storage bersifat deterministik di `santri/{id}/avatar.webp`). Namun menambahkan 2 kolom ini mempercepat sinkronisasi & *cache-busting* otomatis saat foto diganti:

```sql
alter table public.santri
  add column if not exists foto_url text,
  add column if not exists foto_exp bigint;
```

### Konvensi Path & Kompresi
- **Bucket:** `student-photos` (bisa diubah via `NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET`)
- **Path objek:** `santri/{studentId}/avatar.webp` (`upsert: true`, `cacheControl: '3600'`)
- **Ukuran gambar:** dipotong persegi & dikompresi otomatis di browser ke **`320×320` WebP** (fallback JPEG jika browser tidak mendukung `image/webp`).
- **Cache lokal:** `localStorage["foto_<id>"]` sekarang hanya dipakai sebagai *cache URL pratinjau ringan*, bukan penyimpanan gambar utama.

---

## 2. Pemetaan Kolom (`santri` ↔ `Student`)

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
| `foto_url` *(opsional)* | `photoUrl` | URL publik Supabase Storage ber-timestamp `?v=` |
| `foto_exp` *(opsional)* | `photoExpiresAt` | Timestamp masa berlaku foto (1 tahun) |

> **Catatan keamanan skema:** `mapStudentToDb()` sengaja tidak menyertakan `foto_url` / `foto_exp` pada `upsert()` massal agar `saveAll()` tetap sukses meskipun tabel `santri` belum dimigrasi.

## 3. Pemetaan Kolom (`ustadz` ↔ `Teacher`)

| Kolom Supabase | Model TypeScript (`Teacher`) |
| :--- | :--- |
| `user_name` | `username` |
| `password` | `password` |
| `nama` | `name` |

## 4. Pemetaan Kolom (`setoran` ↔ `Recitation`)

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

## 5. Tabel Lainnya

- **`award`**: `id` (`1`), `santri_id` → `awardStudentId`
- **`pengaturan`**: `id` (`1`), `semester_aktif` → `settings.activeSemester`

## 6. Troubleshooting Foto Supabase Storage

| Pesan Error | Penyebab | Solusi |
| :--- | :--- | :--- |
| **Bucket `'student-photos'` belum dibuat** | Bucket belum ada atau nama env berbeda | Buat bucket publik `student-photos` di menu **Storage**, pastikan `NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET` sama |
| **Izin upload ditolak / RLS** | Kebijakan `storage.objects` belum dibuat | Jalankan SQL di bagian **Langkah 2** lewat **SQL Editor** |
| **Foto belum langsung berubah setelah diganti** | Cache CDN browser | Pastikan kolom `foto_url` sudah ditambahkan (agar parameter `?v=` tersimpan) atau *hard refresh* (`Ctrl+Shift+R`) |

## 7. Keamanan Produksi

- Gunakan **hanya publishable / anon key** pada `NUXT_PUBLIC_SUPABASE_ANON_KEY`. **Jangan pernah** menaruh `service_role` key di frontend atau GitHub.
- Ganti `NUXT_PUBLIC_RECOVERY_CODE` melalui **Secret (terenkripsi)** di Dashboard Cloudflare Pages.
