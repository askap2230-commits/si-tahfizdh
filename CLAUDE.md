# CLAUDE.md

Baca `AGENTS.md`, `docs/ARCHITECTURE.md`, dan `docs/I18N_GUIDE.md` sebelum memodifikasi kode.

## Konteks Inti (v2.6.1)
- **Framework:** Nuxt 4 (`app/`) + TypeScript strict + `@nuxt/ui` v4 (otomatis mengelola `@nuxt/fonts` & `@nuxt/icon`) + `@nuxtjs/i18n` v10 + `@iconify-json/lucide` + ESLint v10 + Supabase.
- **Package Manager:** **`pnpm@10.28.0`** (Node `>=22.13.0`).
- **Deploy Target:** Cloudflare Pages (`nitro.preset: 'cloudflare-pages'`, `pages_build_output_dir = "./dist"`).

## Aturan Non-Negosiasi
1. **Syntax English murni** + **komentar dwibahasa (EN | ID)**.
2. **Anti-deadlock `pnpm`:** Dilarang downgrade `pnpm` ke `9.13.2`–`10.12.1` (`pnpm/pnpm#9673`), jangan aktifkan `auto-install-peers=true` di `.npmrc`, dan pertahankan `pnpm.onlyBuiltDependencies`.
3. **Zero dependency bloat:** Jangan tambahkan ulang `@nuxt/fonts`, `@nuxt/icon`, `@nuxt/image`, atau `@nuxt/devtools`. Gunakan native `<img>` untuk aset WebP statis.
4. **Cloudflare output:** Pertahankan `pages_build_output_dir = "./dist"` di `wrangler.toml`.
5. **Zero hardcoded UI text** — semua string lewat `i18n/locales/id.json` & `i18n/locales/en.json` dengan paritas 1-ke-1.
6. **Foto KTS wajib Supabase Storage:** Gunakan `useStudentCardPhoto.ts` (bucket `student-photos`, path `santri/{id}/avatar.webp`). Jangan kembalikan ke `localStorage`-only dan jangan wajibkan `foto_url`/`foto_exp` di `mapStudentToDb()`.
7. **Chatbot deterministik lokal (Zero LLM):** Simpan seluruh intent di `app/data/chatbotKnowledge.ts`, engine di `useChatbot.ts` & `app/utils/chatbot/{normalize,stemmer,similarity,slots,router,typing}.ts`, dan FAB di `app/components/chatbot/AssistantWidget.vue`.
8. **Anti-AI slop:** patuhi sistem desain presisi `https://www.adyen.com/` (`#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, hairline border).


## Chatbot v2.6.1 Guardrails (LOCKED)
- Keep the 8-module UNIX deterministic pipeline in `app/utils/chatbot/` (`normalize.ts`, `stemmer.ts`, `similarity.ts`, `entities.ts`, `dbResponder.ts`, `slots.ts`, `router.ts`, `typing.ts`) with ZERO LLM APIs and ZERO new npm dependencies.
- NEVER expose `teacher.password`, recovery codes, or secrets inside `entities.ts`, `dbResponder.ts`, or `useChatbot.ts`.
- NEVER re-enable bare-surah fuzzy matching without an explicit surah/verse cue, weak-token RRF inflation, or unrestricted `lastIntentId` memory-frame hijacking.
- Keep `AssistantWidget.vue` minimalist with ZERO `#00d16a`/`#00a854` green boxes, ZERO `ZERO LLM` labels, and ZERO percentage confidence badges.

- **Disambiguation Loop Guard (v2.6.1):** `sendChip()` MUST always pass `chip.id` unchanged to `buildReply(chip.prompt, chip.id)` so `student:<id>` and `teacher:<username>` resolve immediately without looping. `slots.ts` (`classQuery`) and `entities.ts` MUST support arbitrary class formats (e.g. `3A`, `VII`, `VIII`, `IX`).
