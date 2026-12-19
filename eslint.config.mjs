// @ts-check
// Official Nuxt ESLint flat configuration | Konfigurasi flat ESLint resmi Nuxt
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    'vue/multi-word-component-names': 'off',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
})
