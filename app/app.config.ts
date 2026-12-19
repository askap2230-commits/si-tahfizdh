// Nuxt UI v4 theme configuration aligned with the Adyen-inspired design system
// Konfigurasi tema Nuxt UI v4 selaras dengan sistem desain inspirasi Adyen
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'emerald',
      neutral: 'slate',
    },
    button: {
      slots: {
        base: 'font-semibold rounded-[6px] transition-colors duration-150 cursor-pointer',
      },
    },
  },
})
