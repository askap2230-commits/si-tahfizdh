# Panduan Upload & Kelola Repository di GitHub

## Cara A: Lewat GitHub Web UI (Tanpa Terminal)

> **Penting:** Interface *Upload files* di browser GitHub biasanya **melewati folder bertitik (*dot-folder*)** seperti `.github/` dan `.cursor/`, serta file `.npmrc`, `.gitignore`, dan `.env.example`.

1. Buat repository baru di [github.com](https://github.com) (`+` → **New repository**, contoh: `serambi-quran-nuxt`).
2. Ekstrak file `.zip` proyek v2.1 di komputer kamu.
3. Pilih **uploading an existing file**, lalu seret dan lepas:
   - Folder `app/`, `docs/`, **`i18n/`**, `public/` (berisi **`images/serambi-hero.webp`**).
   - File `README.md`, `AGENTS.md`, `CLAUDE.md`, `package.json`, `nuxt.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `wrangler.toml`.
4. Klik **Commit changes**.
5. **Tambahkan dot-files secara manual via browser (`Add file → Create new file`):**
   - `.npmrc`
   - `.gitignore`
   - `.env.example`
   - `.github/workflows/ci.yml`
   - `.github/copilot-instructions.md`
   - `.cursor/rules/nuxt-adyen.mdc`

> **Jangan pernah mengunggah file `.env`** yang berisi kredensial rahasia ke GitHub.

## Cara B: Lewat Git CLI

```bash
cd serambi-quran-nuxt
git init
git branch -M main
git add .
git commit -m "feat: Nuxt 4 v2.1 (English syntax, i18n, WebP, lazy loading)"
git remote add origin https://github.com/<USERNAME>/serambi-quran-nuxt.git
git push -u origin main
```

Lanjutkan ke [Panduan Deploy Cloudflare Pages](DEPLOY_CLOUDFLARE_PAGES.md).
