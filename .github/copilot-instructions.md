# GitHub Copilot Instructions — Serambi Qur’an (Nuxt 4 v2.1)

- Use **100% English code syntax** (types, variables, functions, props, emits, routes).
- Include **bilingual comments (`// English | Indonesia`)** for key logic and modules.
- Always use **`pnpm`** and official Nuxt 4 modules (`@nuxt/ui`, `@nuxtjs/i18n`, `@nuxt/image`, `@nuxt/fonts`, `@nuxt/icon`, `@nuxt/eslint`).
- Never hardcode UI strings; add matching keys to both `i18n/locales/id.json` and `i18n/locales/en.json`.
- Keep legacy Supabase schema mapping isolated inside `app/utils/supabaseMapper.ts`.
- Use **WebP** images, `<NuxtImg>`, and `Lazy*` Nuxt components for performance.
- Maintain the Adyen-inspired design (`#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, hairline borders). Avoid AI slop (no heavy blur, neon gradients, or emoji clutter).
