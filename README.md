# Serambi Qur’an – Tahfizh Progress Platform (Nuxt 4, v2.6.0)

Platform pencatatan setoran, evaluasi tahfizh, Kartu Tanda Santri (KTS) digital, pengajuan kenaikan semester, dan Hall of Fame untuk **Pondok Serambi Qur’an, Kabupaten Bogor**.

Dibangun ulang dengan standar **Nuxt 4**, **100% English Code Syntax + Komentar Dwibahasa (EN | ID)**, multi-bahasa resmi **`@nuxtjs/i18n` v10**, aset **WebP**, **Lazy Loading Nuxt 4 (`Lazy*`)**, **`pnpm@10.28.0`**, dan desain **Swiss-editorial / Enterprise Precision** inspirasi **`https://www.adyen.com/`** — cepat, responsif, anti-lag, dan bebas *AI slop*.

## Pembaruan Utama v2.6.0 (Chatbot Minimalis, UNIX-Modular & Zero-Space Matching)

- **UI/UX Minimalis (Tanpa Kotak Hijau):** FAB kapsul bersih `#001222`, header satu baris rapi, animasi **berpikir (*thinking dots*)** dan **mengetik adaptif (*chunked typewriter*)** yang patuh `prefers-reduced-motion`.
- **Arsitektur UNIX-Modular (`app/utils/chatbot/`):** 6 modul murni (`normalize.ts`, `stemmer.ts`, `similarity.ts`, `slots.ts`, `router.ts`, `typing.ts`) memakai **Jaro-Winkler**, **Damerau-Levenshtein**, **Character Trigram**, **BM25**, dan **Reciprocal Rank Fusion (RRF)**.
- **Tahan Spasi Hilang & Typo Berat:** Pertanyaan seperti *`surat annas`*, *`alfatihah`*, *`suratalikhlas`*, *`albaqoroh`*, atau *`gmn cra uplod poto kts`* langsung dikenali dengan tepat.
- **34 Intent Faktual (0 Dependency Baru):** Tetap `pnpm@10.28.0`, `wrangler.toml` `./dist`, dan Supabase Storage utuh.

## Riwayat Fitur Chatbot Awal (v2.4.0)

- **Asisten Lokal Pojok Kanan Bawah (`FAB`):** Menggabungkan pola berbobot ala **ELIZA**, **Minsky/GUS Frames** (*slot filling* & *memory frame*), normalisasi slang & stemming Indonesia, serta fuzzy matching **Damerau-Levenshtein** — 0 dependency baru, tanpa API LLM.
- **Data Live, 114 Surah & Kalkulator Nilai:** Bisa menjawab statistik live Supabase, top Hall of Fame, penerima Award, jumlah ayat 114 surah, hingga menghitung rata-rata & predikat nilai langsung.
- **Mudah Diekspansi:** Seluruh 22 intent disimpan deklaratif di `app/data/chatbotKnowledge.ts` (lihat `docs/CHATBOT_DETERMINISTIC.md`).

## Fitur Supabase Storage Foto KTS & Cloudflare Env (v2.3.0)

- **Upload Foto KTS ke Supabase Storage:** Foto profil Kartu Tanda Santri diunggah langsung sebagai **`Blob` WebP `320×320`** ke bucket **`student-photos`** (`santri/{id}/avatar.webp`) dan otomatis tersinkron lintas perangkat, lengkap dengan indikator loading & tombol hapus.
- **Panduan Cloudflare Pages `[vars]` vs Secret:** Menjelaskan banner kuning Dashboard Cloudflare (`wrangler.toml` `[vars]` untuk variabel publik + **Secret** terenkripsi untuk kunci/rahasia).

## Perbaikan Stabilitas Build (sejak v2.2.1)

- **Bebas Deadlock `pnpm` (`pnpm/pnpm#9673`):** Upgrade `packageManager` dari `pnpm@10.12.1` (yang memiliki bug deadlock di `resolvePeers.ts`) ke **`pnpm@10.28.0`**, plus `pnpm.onlyBuiltDependencies` untuk mencegah error `ERR_PNPM_IGNORED_BUILDS`.
- **Dependensi Ramping & Cepat:** Menghapus `@nuxt/fonts` & `@nuxt/icon` duplikat (sudah otomatis dikelola `@nuxt/ui` v4), menghapus `@nuxt/image` (diganti native `<img>` WebP statis), dan menghapus `@nuxt/devtools` dari `devDependencies`.
- **Ikon Offline Deterministik:** Menambahkan `@iconify-json/lucide` agar ikon `i-lucide-*` ter-bundle lokal tanpa fetch API saat build.
- **ESLint v10 & `.npmrc` Deterministik:** Upgrade dari `eslint@9` (deprecated) ke **ESLint v10** (Node `>=22.13.0`) dan menghapus `auto-install-peers=true` di `.npmrc`.
- **Output Cloudflare Pages Benar:** Memperbaiki `wrangler.toml` → `pages_build_output_dir = "./dist"` (sesuai output resmi Nitro `2.14` `cloudflare-pages`).

## Stack Teknologi

- **Framework:** Nuxt 4 (`^4.7.0`), Vue 3, TypeScript (`strict: true`)
- **Package Manager:** `pnpm@10.28.0` (Node.js `>=22.13.0`)
- **Modul Resmi Nuxt:** `@nuxt/ui` (v4, termasuk `@nuxt/fonts` & `@nuxt/icon`), **`@nuxtjs/i18n` (v10)**, `@nuxt/eslint` (ESLint v10)
- **Ikon Offline:** `@iconify-json/lucide`
- **Database:** Supabase (`@supabase/supabase-js`)
- **Deployment Target:** Cloudflare Pages (Nitro preset `cloudflare-pages`, output `dist`)

## Quick Start (Lokal)

Pastikan **Node.js >= 22.13.0** dan **`pnpm@10.28.0`** aktif (`corepack enable` atau `npm i -g pnpm@10.28.0`). Jika sebelumnya pernah macet, hapus `node_modules` dan `pnpm-lock.yaml` lama terlebih dahulu.

```bash
pnpm install
cp .env.example .env
pnpm dev
```

| Perintah | Fungsi |
| :--- | :--- |
| `pnpm dev` | Server development lokal (`http://localhost:3000`) |
| `pnpm build` | Build produksi Cloudflare Pages (output: `dist`) |
| `pnpm generate` | Pre-render situs statis |
| `pnpm preview` | Pratinjau build secara lokal |
| `pnpm lint` | Pemeriksaan ESLint v10 |
| `pnpm typecheck` | Pemeriksaan tipe TypeScript (`vue-tsc`) |

> **Penting:** Setelah `pnpm install` pertama kali selesai di lokal, **commit & push `pnpm-lock.yaml`** ke GitHub agar build Cloudflare Pages langsung memakai lockfile tanpa resolusi ulang.

## Dokumentasi Lengkap

- [Arsitektur Proyek (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)
- [Sistem Desain Adyen-Inspired (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md)
- [Panduan i18n (`docs/I18N_GUIDE.md`)](docs/I18N_GUIDE.md)
- [Panduan Chatbot Deterministik (`docs/CHATBOT_DETERMINISTIC.md`)](docs/CHATBOT_DETERMINISTIC.md)
- [Skema Database & Mapper Supabase (`docs/DATABASE_SUPABASE.md`)](docs/DATABASE_SUPABASE.md)
- [Panduan Upload & Kelola GitHub (`docs/DEPLOY_GITHUB.md`)](docs/DEPLOY_GITHUB.md)
- [Panduan Deploy ke Cloudflare Pages (`docs/DEPLOY_CLOUDFLARE_PAGES.md`)](docs/DEPLOY_CLOUDFLARE_PAGES.md)

## Guardrails AI Vibe Coding

- `AGENTS.md` — aturan wajib lintas AI agent (Antigravity, Codex, dll.)
- `CLAUDE.md` — panduan khusus Claude / Claude Code
- `.cursor/rules/nuxt-adyen.mdc` — aturan proyek untuk Cursor IDE
- `.github/copilot-instructions.md` — instruksi untuk GitHub Copilot
