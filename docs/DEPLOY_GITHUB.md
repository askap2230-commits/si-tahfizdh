# Panduan Upload & Kelola Repository di GitHub

## Cara A: Lewat GitHub Web UI (Tanpa Terminal)

> **Penting:** Interface *Upload files* di browser GitHub biasanya **melewati folder bertitik (*dot-folder*)** seperti `.github/` dan `.cursor/`, serta file `.npmrc`, `.gitignore`, dan `.env.example`.

1. Buat repository baru di [github.com](https://github.com) (`+` → **New repository**, contoh: `serambi-quran-nuxt`).
2. Ekstrak file `.zip` proyek v2.2 di komputer kamu.
3. **(Sangat Disarankan)** Jalankan `pnpm install` sekali di lokal (`Node >=22.13.0` + `pnpm@10.28.0`) untuk menghasilkan **`pnpm-lock.yaml`** yang bersih dan cepat.
4. Pilih **uploading an existing file**, lalu seret dan lepas:
   - Folder `app/`, `docs/`, **`i18n/`**, `public/` (berisi **`images/serambi-hero.webp`**).
   - File `README.md`, `AGENTS.md`, `CLAUDE.md`, `package.json`, **`pnpm-lock.yaml`**, `nuxt.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `wrangler.toml`.
5. Klik **Commit changes**.
6. **Tambahkan dot-files secara manual via browser (`Add file → Create new file`):**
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
pnpm install
git init
git branch -M main
git add .
git commit -m "fix: v2.2 resolve pnpm deadlock, slim deps, and Cloudflare .output/public"
git remote add origin https://github.com/<USERNAME>/serambi-quran-nuxt.git
git push -u origin main
```

Lanjutkan ke [Panduan Deploy Cloudflare Pages](DEPLOY_CLOUDFLARE_PAGES.md).
