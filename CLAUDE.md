# CLAUDE.md

Baca `AGENTS.md`, `docs/ARCHITECTURE.md`, dan `docs/I18N_GUIDE.md` sebelum memodifikasi kode.

## Konteks Inti (v2.1)
- **Framework:** Nuxt 4 (`app/`) + TypeScript strict + `@nuxt/ui` v4 + `@nuxtjs/i18n` v10 + `@nuxt/image` + Supabase.
- **Package Manager:** `pnpm`.
- **Deploy Target:** Cloudflare Pages (`nitro.preset: 'cloudflare-pages'`).

## Aturan Non-Negosiasi
1. **Syntax English murni** + **komentar dwibahasa (EN | ID)**.
2. **Zero hardcoded UI text** — semua string lewat `i18n/locales/id.json` & `i18n/locales/en.json` dengan paritas 1-ke-1.
3. **Semua gambar wajib `.webp`**, gunakan `<NuxtImg>` dan komponen `Lazy*` Nuxt 4.
4. **Jangan rusak adapter Supabase** di `app/utils/supabaseMapper.ts`.
5. **Anti-AI slop:** patuhi sistem desain presisi `https://www.adyen.com/` (`#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, hairline border).
