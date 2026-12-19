# Panduan Deploy & Environment Variables di Cloudflare Pages

Proyek ini sudah dikonfigurasi dengan **Nitro preset `cloudflare-pages`**, **`pnpm@10.28.0`**, **`@nuxtjs/i18n` v10 (`no_prefix`)**, aset lokal **WebP** (`public/images/serambi-hero.webp`), dan **Supabase Storage** untuk foto KTS santri.

---

## 1. Build Settings Cloudflare Pages

1. Buka [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
2. Pilih repository GitHub kamu → klik **Begin setup**.
3. Gunakan pengaturan berikut:

| Pengaturan | Nilai |
| :--- | :--- |
| **Production branch** | `main` |
| **Framework preset** | `Nuxt.js` (atau `None`) |
| **Build command** | `pnpm build` |
| **Build output directory** | `dist` |

> **Penting:** Nitro `2.14` dengan preset `cloudflare-pages` menulis hasil build ke folder **`dist`**, **bukan** `.output/public`. Pastikan `pages_build_output_dir = "./dist"` tetap terjaga di `wrangler.toml`.

---

## 2. Kenapa Muncul Banner Kuning di Cloudflare Dashboard?

> *"Variabel lingkungan untuk proyek ini dikelola melalui `wrangler.toml`. Hanya Secret (variabel terenkripsi) yang dapat dikelola melalui Dashboard."*

Ini **bukan error**. Saat repositori memiliki file `wrangler.toml` dengan blok **`[vars]`**, Cloudflare otomatis:
- Mengunci seluruh variabel *plain text* (biasa) ke dalam file `wrangler.toml`.
- Mengubah menu Dashboard **Settings → Variables and Secrets** agar hanya menerima tipe **`Secret` (terenkripsi)**.

### Opsi A (Direkomendasikan): `[vars]` di `wrangler.toml` + `Secret` di Dashboard
Sudah diterapkan langsung pada `wrangler.toml` v2.3.0:

**Di `wrangler.toml` bagian `[vars]` (publik / non-rahasia):**
```toml
[vars]
NODE_VERSION = "22"
NUXT_PUBLIC_SUPABASE_URL = "https://pagpluqktjelhusouenb.supabase.co"
NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET = "student-photos"
NUXT_PUBLIC_MIN_SCORE = "75"
```

**Di Cloudflare Dashboard (`Variables and Secrets` → Tipe: `Secret`):**

| Nama Variabel | Isi Nilai |
| :--- | :--- |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | `<publishable_atau_anon_key_supabase>` |
| `NUXT_PUBLIC_RECOVERY_CODE` | `<kode_pemulihan_baru_kamu>` |

### Opsi B (Jika ingin mengelola semua variabel lewat Dashboard UI)
Hapus seluruh blok `[vars]` dari `wrangler.toml`, commit ke GitHub, lalu seluruh variabel di atas dapat diisi bebas dari Dashboard Cloudflare.

> **Catatan:** Setelah menambah atau mengubah **Secret** di Dashboard, klik **Deployments → Retry deployment** (atau push commit baru) agar nilai terbaru terpakai saat build.

---

## 3. Daftar Lengkap Environment Variables

| Variabel | Sifat | Default | Fungsi |
| :--- | :--- | :--- | :--- |
| `NODE_VERSION` | Publik (`[vars]`) | `22` | Versi Node.js build Cloudflare (`>=22.13.0` untuk ESLint v10) |
| `NUXT_PUBLIC_SUPABASE_URL` | Publik (`[vars]`) | `https://pagpluqktjelhusouenb.supabase.co` | URL proyek Supabase |
| `NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET` | Publik (`[vars]`) | `student-photos` | Nama bucket Supabase Storage untuk foto KTS |
| `NUXT_PUBLIC_MIN_SCORE` | Publik (`[vars]`) | `75` | Nilai minimum kelulusan setoran |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | **Secret** | *(di Dashboard)* | Publishable / anon key Supabase (jangan `service_role`) |
| `NUXT_PUBLIC_RECOVERY_CODE` | **Secret** | *(di Dashboard)* | Kode pemulihan akun ustadz |

---

## 4. Troubleshooting `pnpm install` Hang / Output Not Found

- **Gejala hang:** Log berhenti di `Progress: resolved ..., reused 0, downloaded ..., added 0`.
  - **Penyebab:** Bug deadlock pada `pnpm@9.13.2`–`pnpm@10.12.1` (`pnpm/pnpm#9673`).
  - **Solusi:** Sudah diperbaiki di `package.json` dengan **`pnpm@10.28.0`**. Pastikan `node_modules` & `pnpm-lock.yaml` lama yang sempat macet dihapus sebelum install ulang.
- **Gejala `Error: Output directory ".output/public" not found`:**
  - **Penyebab:** `wrangler.toml` salah menunjuk `.output/public`.
  - **Solusi:** Pastikan `pages_build_output_dir = "./dist"` di `wrangler.toml`.
- **Foto KTS gagal diunggah:**
  - Pastikan bucket **`student-photos`** (Public = ON) dan kebijakan RLS SQL sudah dibuat sesuai [Panduan Database & Storage Supabase](DATABASE_SUPABASE.md).
