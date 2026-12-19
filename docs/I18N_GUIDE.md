# Panduan Multi-Bahasa (`@nuxtjs/i18n` v10)

Aplikasi menggunakan modul resmi **`@nuxtjs/i18n` v10** (berbasis Vue I18n v11) dengan **lazy-loaded JSON** agar ukuran bundle awal tetap ringan.

## 1. Konfigurasi Utama (`nuxt.config.ts`)

- **Default Locale:** `id` (Bahasa Indonesia)
- **Supported Locales:** `id` (`i18n/locales/id.json`) dan `en` (`i18n/locales/en.json`)
- **Strategy:** `no_prefix` (URL tetap bersih `/` dan `/dashboard/teacher`, ramah Cloudflare Pages)
- **Cookie Persistensi:** `serambi_locale` (`useCookie: true`)

## 2. Aturan Wajib Pengeditan

1. **Jangan menulis teks UI hardcoded** di template `.vue` atau di toast/validasi. Selalu gunakan `t('namespace.key')`.
2. **Wajib menjaga paritas 1-ke-1:** Setiap kali menambah key di `i18n/locales/id.json`, tambahkan key yang **sama persis** di `i18n/locales/en.json`.
3. **Parameter dinamis:** Gunakan placeholder `{name}`, `{count}`, `{score}` secara konsisten di kedua file.
4. **Menambah bahasa baru (opsional):**
   - Buat file baru mis. `i18n/locales/ar.json` dengan seluruh key yang sama.
   - Daftarkan di array `i18n.locales` pada `nuxt.config.ts`.
   - Tambahkan tombol baru di `app/components/ui/LanguageSwitcher.vue`.
