# GitHub Copilot Instructions — Serambi Qur’an (Nuxt 4 v2.6.1)

- Keep **`packageManager: "pnpm@10.28.0"`** (never downgrade to `9.13.2`–`10.12.1`, which triggers deadlock `pnpm/pnpm#9673`).
- Keep dependencies minimal: do **not** re-add `@nuxt/fonts`, `@nuxt/icon` (`@nuxt/ui` v4 registers them automatically), `@nuxt/image`, or `@nuxt/devtools`. Keep `@iconify-json/lucide` for offline icon bundling and **ESLint v10**.
- Do **not** add `auto-install-peers=true` to `.npmrc`. Keep `pnpm.onlyBuiltDependencies` in `package.json`.
- Keep `pages_build_output_dir = "./dist"` in `wrangler.toml` (never `./.output/public` for Nitro `2.14` `cloudflare-pages`).
- Use **100% English code syntax** (types, variables, functions, props, emits, routes) and **bilingual comments (`// English | Indonesia`)**.
- Never hardcode UI strings; add matching keys to both `i18n/locales/id.json` and `i18n/locales/en.json`.
- Upload student ID card photos to **Supabase Storage** (`student-photos`, path `santri/{id}/avatar.webp`, WebP `Blob`); never revert to `localStorage`-only.
- Keep legacy Supabase schema mapping isolated inside `app/utils/supabaseMapper.ts`.
- Use **WebP** images with native `<img>` and `Lazy*` Nuxt components for performance.
- Keep the bottom-right assistant chatbot **100% deterministic (zero LLM)** using the UNIX-modular `app/utils/chatbot/*.ts` engine, 34 declarative intents in `app/data/chatbotKnowledge.ts`, and minimalist FAB UI (no green boxes).
- Maintain the Adyen-inspired design (`#FFFFFF`, `#F6F5F4`, `#001222`, `#00D16A`, hairline borders). Avoid AI slop (no heavy blur, neon gradients, or emoji clutter).


## Chatbot v2.6.1 Guardrails (LOCKED)
- Keep the 8-module UNIX deterministic pipeline in `app/utils/chatbot/` (`normalize.ts`, `stemmer.ts`, `similarity.ts`, `entities.ts`, `dbResponder.ts`, `slots.ts`, `router.ts`, `typing.ts`) with ZERO LLM APIs and ZERO new npm dependencies.
- NEVER expose `teacher.password`, recovery codes, or secrets inside `entities.ts`, `dbResponder.ts`, or `useChatbot.ts`.
- NEVER re-enable bare-surah fuzzy matching without an explicit surah/verse cue, weak-token RRF inflation, or unrestricted `lastIntentId` memory-frame hijacking.
- Keep `AssistantWidget.vue` minimalist with ZERO `#00d16a`/`#00a854` green boxes, ZERO `ZERO LLM` labels, and ZERO percentage confidence badges.

- **Disambiguation Loop Guard (v2.6.1):** `sendChip()` MUST always pass `chip.id` unchanged to `buildReply(chip.prompt, chip.id)` so `student:<id>` and `teacher:<username>` resolve immediately without looping. `slots.ts` (`classQuery`) and `entities.ts` MUST support arbitrary class formats (e.g. `3A`, `VII`, `VIII`, `IX`).
