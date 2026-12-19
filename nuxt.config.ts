// Nuxt 4 configuration for Serambi Qur'an (Adyen-inspired, i18n, WebP, Supabase Storage, Cloudflare Pages)
// Konfigurasi Nuxt 4 untuk Serambi Qur'an (inspirasi Adyen, i18n, WebP, Supabase Storage, Cloudflare Pages)
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',

  // Keep DevTools disabled by default to avoid extra CI/build overhead
  // Nonaktifkan DevTools secara default untuk menghindari overhead build/CI
  devtools: {
    enabled: false,
  },

  // @nuxt/ui v4 automatically registers @nuxt/fonts and @nuxt/icon via moduleDependencies
  // @nuxt/ui v4 otomatis mendaftarkan @nuxt/fonts dan @nuxt/icon melalui moduleDependencies
  modules: [
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxt/eslint',
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'id',
      },
      title: 'Serambi Qur’an – Tahfizh Progress Platform',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content: 'Tahfizh recitation tracking, evaluation, digital student ID card, and Hall of Fame for Pondok Serambi Qur’an, Bogor.',
        },
        { name: 'theme-color', content: '#001222' },
      ],
      link: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          href: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Crect width="32" height="32" rx="6" fill="%23001222"/%3E%3Crect x="9" y="9" width="14" height="14" rx="2" fill="%2300D16A"/%3E%3C/svg%3E',
        },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  // Public runtime environment variables (mapped from wrangler.toml [vars] / Cloudflare Dashboard Secrets / .env)
  // Variabel lingkungan publik runtime (dipetakan dari wrangler.toml [vars] / Secret Dashboard Cloudflare / .env)
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || 'https://pagpluqktjelhusouenb.supabase.co',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_RNJitLS-R6Wv7I289lNTHw_ZRWMFLMP',
      supabasePhotoBucket: process.env.NUXT_PUBLIC_SUPABASE_PHOTO_BUCKET || 'student-photos',
      recoveryCode: process.env.NUXT_PUBLIC_RECOVERY_CODE || 'SERAMBI-2026',
      minPassingScore: Number(process.env.NUXT_PUBLIC_MIN_SCORE || 75),
    },
  },

  // Official @nuxtjs/i18n v10 config with lazy-loaded JSON locales
  // Konfigurasi resmi @nuxtjs/i18n v10 dengan lazy-load file bahasa JSON
  i18n: {
    defaultLocale: 'id',
    strategy: 'no_prefix',
    lazy: true,
    langDir: 'locales',
    locales: [
      { code: 'id', language: 'id-ID', name: 'Bahasa Indonesia', file: 'id.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'serambi_locale',
      redirectOn: 'root',
      alwaysRedirect: false,
      fallbackLocale: 'id',
    },
  },

  fonts: {
    families: [
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [400, 500, 600, 700, 800] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600] },
      { name: 'Amiri', provider: 'google', weights: [400, 700] },
    ],
  },

  // Offline-bundled Lucide icons via @iconify-json/lucide
  // Bundle ikon Lucide offline melalui @iconify-json/lucide
  icon: {
    mode: 'svg',
    clientBundle: {
      scan: true,
    },
  },

  ui: {
    colorMode: false,
  },

  nitro: {
    preset: 'cloudflare-pages',
    prerender: {
      autoSubfolderIndex: false,
      routes: ['/'],
    },
  },

  // Prerender landing page for instant TTFB; run auth/dashboard client-side for smooth interactivity
  // Prerender landing page untuk TTFB instan; jalankan auth/dashboard di sisi klien agar lancar
  routeRules: {
    '/': { prerender: true },
    '/login': { ssr: false },
    '/dashboard/**': { ssr: false },
  },

  typescript: {
    strict: true,
  },

  eslint: {
    config: {
      stylistic: false,
    },
  },
})
