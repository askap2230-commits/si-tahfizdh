# Panduan Deploy ke Cloudflare Pages dari GitHub

Proyek ini sudah dikonfigurasi dengan **Nitro preset `cloudflare-pages`**, **`pnpm@10.28.0`**, **`@nuxtjs/i18n` v10 (`no_prefix`)**, dan aset lokal **WebP** (`public/images/serambi-hero.webp`) sehingga build dan deploy di Cloudflare Pages cepat dan stabil.

## Langkah Deploy

1. Pastikan seluruh folder termasuk `i18n/`, `public/images/serambi-hero.webp`, serta **`pnpm-lock.yaml`** (hasil `pnpm install` pertama di lokal) sudah ada di GitHub.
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

## Troubleshooting `pnpm install` Hang / Lambat

- **Gejala:** Log berhenti di `Progress: resolved ..., reused 0, downloaded ..., added 0` dan tidak pernah lanjut.
- **Penyebab:** Bug deadlock di `pnpm@9.13.2`–`pnpm@10.12.1` (`pnpm/pnpm#9673`).
- **Solusi (sudah diterapkan di v2.2):**
  1. Pastikan `package.json` memakai `"packageManager": "pnpm@10.28.0"` (atau lebih baru).
  2. Hapus `node_modules` & `pnpm-lock.yaml` lama yang sempat macet, lalu jalankan `pnpm install` ulang di lokal.
  3. Commit & push `pnpm-lock.yaml` baru ke GitHub agar Cloudflare Pages langsung memasang paket secara instan tanpa resolusi ulang.
  4. Jika memakai `wrangler.toml`, pastikan `pages_build_output_dir = "./dist"` (bukan `./.output/public` — Nitro `2.14` preset `cloudflare-pages` menghasilkan folder `dist`).
- Untuk migrasi masa depan ke Cloudflare Workers, cukup ubah `nitro.preset` menjadi `'cloudflare-module'` di `nuxt.config.ts`.
