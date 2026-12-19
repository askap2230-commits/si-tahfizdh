# Panduan Deploy ke Cloudflare Pages dari GitHub

Proyek ini sudah dikonfigurasi dengan **Nitro preset `cloudflare-pages`**, **`@nuxtjs/i18n` v10 (`no_prefix`)**, dan aset lokal **WebP** (`public/images/serambi-hero.webp`) sehingga sangat ringan saat dijalankan di Cloudflare Pages.

## Langkah Deploy

1. Pastikan seluruh folder termasuk `i18n/` dan `public/images/serambi-hero.webp` sudah ada di GitHub.
2. Buka [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
3. Pilih repository `serambi-quran-nuxt` → klik **Begin setup**.
4. Masukkan **Build settings**:

| Pengaturan | Nilai |
| :--- | :--- |
| **Production branch** | `main` |
| **Framework preset** | `Nuxt.js` (atau `None`) |
| **Build command** | `pnpm build` |
| **Build output directory** | `dist` |

5. Tambahkan **Environment variables**:

| Nama Variabel | Contoh Nilai |
| :--- | :--- |
| `NODE_VERSION` | `22` |
| `NUXT_PUBLIC_SUPABASE_URL` | `https://pagpluqktjelhusouenb.supabase.co` |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | `<publishable_atau_anon_key>` |
| `NUXT_PUBLIC_RECOVERY_CODE` | `<kode_pemulihan_baru>` |
| `NUXT_PUBLIC_MIN_SCORE` | `75` |

6. Klik **Save and Deploy**.

## Catatan Penting

- Jalankan `pnpm install` sekali di lokal untuk menghasilkan `pnpm-lock.yaml`, lalu commit ke GitHub agar build di Cloudflare Pages selalu deterministik dan cepat.
- Jika data Supabase tidak tampil, cek Environment Variables lalu klik **Retry deployment**.
- Untuk migrasi masa depan ke Cloudflare Workers, cukup ubah `nitro.preset` menjadi `'cloudflare-module'` di `nuxt.config.ts`.
