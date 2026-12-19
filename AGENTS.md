# AGENTS.md — Mandatory AI Vibe Coding Guardrails

File ini adalah **aturan wajib (anti-rusak)** untuk seluruh AI coding agent (Google Antigravity IDE, Codex, Claude Code, Cursor, Copilot) pada repositori **Serambi Qur’an (Nuxt 4 v2.6.1)**.

## 1. Standar Kode & Arsitektur (WAJIB)

1. **100% English Code Syntax:** Semua nama file, variabel, fungsi, tipe/interface, props, emits, tab ID, dan class CSS baru WAJIB menggunakan Bahasa Inggris profesional (`Student`, `Teacher`, `Recitation`, `PromotionStatus`).
2. **Komentar Dwibahasa (EN | ID):** Sertakan komentar ringkas dalam **dua bahasa** (`// English explanation | Penjelasan Bahasa Indonesia`) pada setiap file dan blok logika penting.
3. **Package Manager:** Selalu gunakan **`pnpm`** (dilarang memakai `npm` atau `yarn`).
4. **Supabase Storage Foto KTS (WAJIB):** Foto KTS wajib diunggah ke **Supabase Storage** (bucket `NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET`, default `student-photos`, path `santri/{id}/avatar.webp`, `Blob` WebP `320×320`). **DILARANG** mengembalikan penyimpanan utama foto ke `localStorage`-only.
5. **Adapter Supabase Terkunci:** DILARANG mengubah nama tabel/kolom Supabase (`santri`, `ustadz`, `setoran`, `award`, `pengaturan`, `user_name`, `santri_id`, `semester_aktif`). Semua pemetaan hanya boleh dilakukan di **`app/utils/supabaseMapper.ts`**.
6. **Kompatibilitas Storage & Route Lama:** Pertahankan kunci `serambi-sess-v3`, `foto_<id>`, dan file redirect `app/pages/dashboard/ustadz.vue` & `santri.vue`.

## 2. Hard Build & Dependency Guardrails (ANTI-STUCK / ANTI-REGRESSION)

- **DILARANG** downgrade atau mem-pin `packageManager` ke **`pnpm@9.13.2`–`pnpm@10.12.1`** karena bug deadlock resmi **`pnpm/pnpm#9673`** (`resolvePeers.ts` hang permanen di `Progress: resolved ..., added 0`). Pertahankan **`pnpm@10.28.0`** atau lebih baru yang sudah lolos pengujian.
- **DILARANG** menambahkan ulang dependensi ganda/tidak perlu ke `package.json` atau `nuxt.config.ts`:
  - `@nuxt/fonts` & `@nuxt/icon` sudah otomatis dikelola oleh `@nuxt/ui` v4 via `moduleDependencies`.
  - `@nuxt/image` tidak dipakai (aset WebP sudah dioptimasi statis di `public/images/`); gunakan tag native `<img>` yang teroptimasi.
  - `@nuxt/devtools` tidak boleh masuk ke `devDependencies` CI/produksi.
- **WAJIB** pertahankan **`@iconify-json/lucide`** di `devDependencies` agar ikon `i-lucide-*` ter-bundle offline tanpa request API saat build.
- **WAJIB** pertahankan **ESLint v10** (*flat config* `eslint.config.mjs`) dan `engines.node >= 22.13.0`.
- **WAJIB** pertahankan `pnpm.onlyBuiltDependencies` di `package.json` dan jangan aktifkan kembali `auto-install-peers=true` di `.npmrc`.
- **WAJIB** pertahankan `pages_build_output_dir = "./dist"` di `wrangler.toml` (JANGAN ubah ke `./.output/public` — Nitro `2.14` preset `cloudflare-pages` menulis output ke `dist`).

## 3. Sistem Multi-Bahasa (`@nuxtjs/i18n` v10)

- **DILARANG** menulis teks UI hardcoded di file `.vue` atau toast/error.
- Semua teks wajib menggunakan `t('namespace.key')` dari `useI18n()`.
- Setiap penambahan key di `i18n/locales/id.json` WAJIB memiliki key identik di `i18n/locales/en.json`.

## 4. Performa, Lazy Loading & WebP

- **Semua aset gambar WAJIB berformat `.webp`** (jangan menambahkan `.jpg` / `.png` mentah untuk foto).
- Gunakan tag `<img>` native dengan `loading="eager"`, `decoding="async"`, `fetchpriority="high"`, `width`, dan `height` eksplisit untuk hero utama, serta `loading="lazy"` + `decoding="async"` untuk gambar *below-the-fold*.
- Gunakan prefix **`Lazy*`** bawaan Nuxt 4 untuk section *below-the-fold* dan modal interaktif (`LazyAuthModal`, `LazyDashboardStudentCardModal`, `LazyDashboardHallOfFamePanel`, `LazyUiConfirmDialog`).

## 5. Sistem Desain Anti-AI Slop (`https://www.adyen.com/`)

- Palet ketat: `#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, `#00A854`, `#E2E5E8`.
- **DILARANG:** glassmorphism/blur berat (`backdrop-filter: blur()`), neon gradient, border *conic-gradient* berputar, partikel DOM, drop shadow tebal, atau emoji dekoratif acak.
- Wajib gunakan `mono-eyebrow`, `tabular`, hairline border 1px, radius `6px`–`8px`, dan ikon `i-lucide-*`.

## 6. Chatbot Deterministik (ZERO LLM)

- Chatbot lokal di pojok kanan bawah (`LazyChatbotAssistantWidget` → `useChatbot.ts` + `app/utils/chatbot/{normalize,stemmer,similarity,slots,router,typing}.ts` + `app/data/chatbotKnowledge.ts`) **WAJIB tetap 100% deterministik (tanpa API LLM / biaya / paket npm baru)**.
- Pengetahuan baru wajib ditambahkan secara deklaratif di `app/data/chatbotKnowledge.ts` (jangan membuat rantai `if/else` panjang di file `.vue`).
- Pertahankan arsitektur **UNIX-modular** di `app/utils/chatbot/` (pencocokan tanpa spasi/fonetik 114 surah, Jaro-Winkler, Damerau-Levenshtein, Trigram, BM25, RRF, dan animasi berpikir/mengetik adaptif).
- **UI FAB/Chatbot:** Jaga desain tetap minimalis tanpa elemen **kotak hijau**, tanpa label teknis *ZERO LLM*, dan tanpa badge persentase confidence.

## 7. Verifikasi Sebelum Selesai

```bash
pnpm lint
pnpm typecheck
pnpm build
```


## Chatbot v2.6.1 Guardrails (LOCKED)
- Keep the 8-module UNIX deterministic pipeline in `app/utils/chatbot/` (`normalize.ts`, `stemmer.ts`, `similarity.ts`, `entities.ts`, `dbResponder.ts`, `slots.ts`, `router.ts`, `typing.ts`) with ZERO LLM APIs and ZERO new npm dependencies.
- NEVER expose `teacher.password`, recovery codes, or secrets inside `entities.ts`, `dbResponder.ts`, or `useChatbot.ts`.
- NEVER re-enable bare-surah fuzzy matching without an explicit surah/verse cue, weak-token RRF inflation, or unrestricted `lastIntentId` memory-frame hijacking.
- Keep `AssistantWidget.vue` minimalist with ZERO `#00d16a`/`#00a854` green boxes, ZERO `ZERO LLM` labels, and ZERO percentage confidence badges.

- **Disambiguation Loop Guard (v2.6.1):** `sendChip()` MUST always pass `chip.id` unchanged to `buildReply(chip.prompt, chip.id)` so `student:<id>` and `teacher:<username>` resolve immediately without looping. `slots.ts` (`classQuery`) and `entities.ts` MUST support arbitrary class formats (e.g. `3A`, `VII`, `VIII`, `IX`).
