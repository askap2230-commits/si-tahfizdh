# AGENTS.md — Mandatory AI Vibe Coding Guardrails

File ini adalah **aturan wajib (anti-rusak)** untuk seluruh AI coding agent (Google Antigravity IDE, Codex, Claude Code, Cursor, Copilot) pada repositori **Serambi Qur’an (Nuxt 4 v2.1)**.

## 1. Standar Kode & Arsitektur (WAJIB)

1. **100% English Code Syntax:** Semua nama file, variabel, fungsi, tipe/interface, props, emits, tab ID, dan class CSS baru WAJIB menggunakan Bahasa Inggris profesional (`Student`, `Teacher`, `Recitation`, `PromotionStatus`).
2. **Komentar Dwibahasa (EN | ID):** Sertakan komentar ringkas dalam **dua bahasa** (`// English explanation | Penjelasan Bahasa Indonesia`) pada setiap file dan blok logika penting.
3. **Package Manager:** Selalu gunakan **`pnpm`** (dilarang memakai `npm` atau `yarn`).
4. **Adapter Supabase Terkunci:** DILARANG mengubah nama tabel/kolom Supabase (`santri`, `ustadz`, `setoran`, `award`, `pengaturan`, `user_name`, `santri_id`, `semester_aktif`). Semua pemetaan hanya boleh dilakukan di **`app/utils/supabaseMapper.ts`**.
5. **Kompatibilitas Storage & Route Lama:** Pertahankan kunci `serambi-sess-v3`, `foto_<id>`, dan file redirect `app/pages/dashboard/ustadz.vue` & `santri.vue`.

## 2. Sistem Multi-Bahasa (`@nuxtjs/i18n` v10)

- **DILARANG** menulis teks UI hardcoded di file `.vue` atau toast/error.
- Semua teks wajib menggunakan `t('namespace.key')` dari `useI18n()`.
- Setiap penambahan key di `i18n/locales/id.json` WAJIB memiliki key identik di `i18n/locales/en.json`.

## 3. Performa, Lazy Loading & WebP

- **Semua aset gambar WAJIB berformat `.webp`** (jangan menambahkan `.jpg` / `.png` mentah untuk foto).
- Gunakan `<NuxtImg>` dengan `loading="lazy"` dan `decoding="async"` untuk gambar *below-the-fold*, serta `loading="eager"` + `fetchpriority="high"` hanya untuk hero utama.
- Gunakan prefix **`Lazy*`** bawaan Nuxt 4 untuk section *below-the-fold* dan modal interaktif (`LazyAuthModal`, `LazyDashboardStudentCardModal`, `LazyDashboardHallOfFamePanel`, `LazyUiConfirmDialog`).

## 4. Sistem Desain Anti-AI Slop (`https://www.adyen.com/`)

- Palet ketat: `#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, `#00A854`, `#E2E5E8`.
- **DILARANG:** glassmorphism/blur berat (`backdrop-filter: blur()`), neon gradient, border *conic-gradient* berputar, partikel DOM, drop shadow tebal, atau emoji dekoratif acak.
- Wajib gunakan `mono-eyebrow`, `tabular`, hairline border 1px, radius `6px`–`8px`, dan ikon `i-lucide-*`.

## 5. Verifikasi Sebelum Selesai

```bash
pnpm lint
pnpm typecheck
pnpm build
```
