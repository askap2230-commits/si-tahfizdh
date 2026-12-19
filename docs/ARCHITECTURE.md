# Arsitektur Proyek Nuxt 4 (v2.5.0)

## 1. Struktur Direktori

```text
i18n/
└── locales/
    ├── id.json                  # Kamus Bahasa Indonesia (default)
    └── en.json                  # Kamus English (paritas 1-ke-1 dengan id.json)

public/
└── images/
    └── serambi-hero.webp        # Aset lokal WebP teroptimasi (71.8 KB)

app/
├── app.vue                      # Root shell: html lang sync, initSession(), loadData()
├── app.config.ts                # Konfigurasi tema @nuxt/ui v4
├── assets/css/main.css          # Tailwind v4 + design tokens Adyen
├── components/
│   ├── layout/                  # SiteHeader (morphing), SiteFooter, AppTopbar
│   ├── landing/                 # 7 section landing page (5 below-the-fold memakai Lazy*)
│   ├── auth/                    # AuthModal (modal & standalone /login)
│   ├── dashboard/               # StatLedgerRow, AwardBanner, RecitationTable, HallOfFamePanel, StudentCardModal, StatusTimeline
│   ├── chatbot/                 # AssistantWidget (FAB pojok kanan bawah, zero LLM)
│   └── ui/                      # LanguageSwitcher, ToastContainer, ConfirmDialog
├── composables/
│   ├── useSupabase.ts           # Singleton Supabase client
│   ├── useSerambiStore.ts       # Store reaktif terpusat (model English)
│   ├── useAuth.ts               # Sesi dual-role (kompatibel payload lama & v2)
│   ├── useStudentCardPhoto.ts   # Upload/hapus foto KTS di Supabase Storage (WebP Blob)
│   └── useAppToast.ts           # Notifikasi ringan
├── data/
│   ├── surah.ts                 # 114 surah, jumlah ayat, kelas VII-IX
│   └── chatbotKnowledge.ts      # 34 intent deklaratif chatbot (EN/ID)
├── layouts/                     # default.vue & dashboard.vue
├── pages/
│   ├── index.vue                # Landing page (prerendered)
│   ├── login.vue                # Login standalone
│   └── dashboard/
│       ├── index.vue            # Pengarah otomatis sesuai role
│       ├── teacher.vue          # Panel Ustadz
│       ├── student.vue          # Portal Santri
│       ├── ustadz.vue           # Redirect kompatibel → /dashboard/teacher
│       └── santri.vue           # Redirect kompatibel → /dashboard/student
├── types/serambi.ts             # Interface TypeScript English murni
└── utils/
    ├── tahfizh.ts               # Fungsi murni nilai, predikat, ranking, format tanggal
    ├── supabaseMapper.ts        # Adapter tunggal DB Indonesia ↔ model English
    └── chatbot/                 # Engine UNIX-modular (normalize, stemmer, similarity, slots, router, typing)
```

## 2. Modul & Dependensi Ramping (v2.5.0)

- **`@nuxt/ui` v4:** Secara otomatis mendaftarkan & mengelola `@nuxt/fonts` dan `@nuxt/icon` melalui `moduleDependencies` sehingga tidak ada duplikasi paket top-level.
- **`@iconify-json/lucide`:** Bundle ikon `i-lucide-*` secara offline saat build tanpa memanggil API eksternal.
- **`@nuxtjs/i18n` v10:** Lazy-load kamus `id.json` & `en.json` dengan `strategy: 'no_prefix'`.
- **`@nuxt/eslint` + ESLint v10:** Flat config modern (`eslint.config.mjs`, Node `>=22.13.0`).
- **Dihapus secara sengaja:** `@nuxt/image` (tidak diperlukan untuk 1 gambar WebP statis), `@nuxt/devtools` (overhead CI/install), dan `auto-install-peers=true`.

## 3. Lapisan Adapter (`app/utils/supabaseMapper.ts`)

Agar seluruh kode aplikasi memakai sintaks English profesional **tanpa merusak tabel Supabase yang sudah berjalan**, semua konversi nama kolom dan enum hanya dilakukan di `app/utils/supabaseMapper.ts`:
- `santri` (`nama`, `user_name`, `kelas`, `juz`, `naik`, `cat`, `aju`, `notif`) ↔ `Student`
- `ustadz` (`user_name`, `password`, `nama`) ↔ `Teacher`
- `setoran` (`santri_id`, `surah`, `dari`, `sampai`, `jenis`, `k`, `t`, `m`, `tgl`) ↔ `Recitation`

## 4. Strategi Performa & Lazy Loading

- **`Lazy*` Code Splitting:** Komponen *below-the-fold* dan modal interaktif (`LazyLandingPlatformShowcase`, `LazyLandingRoleSplitAccordion`, `LazyLandingLedgerMetrics`, `LazyLandingFeatureBento`, `LazyLandingFinalCtaBanner`, `LazyAuthModal`, `LazyDashboardStudentCardModal`, `LazyDashboardHallOfFamePanel`, `LazyUiConfirmDialog`) dimuat hanya saat dibutuhkan.
- **Native `<img>` & WebP:** Gambar hero memakai `public/images/serambi-hero.webp` dengan `loading="eager"`, `decoding="async"`, `fetchpriority="high"`, `width="1080"`, dan `height="608"`, sementara foto KTS memakai `loading="lazy"` + `decoding="async"` dan kompresi WebP `320×320`.
- **Route Rules & Cloudflare Pages:** `/` diprerender statis (`prerender: true`); `/login` dan `/dashboard/**` berjalan client-side (`ssr: false`) agar bebas mismatch hydration. Output build Nitro `2.14` (`cloudflare-pages`) berada di `dist`.
- **Anti-Lag:** Tanpa `backdrop-filter: blur()` berlapis, tanpa animasi partikel DOM, dan mematuhi `prefers-reduced-motion`.
