# Sistem Desain (Inspirasi `adyen.com`)

## 1. Palet Warna Disiplin

| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| `--color-adyen-white` | `#FFFFFF` | Latar utama section terang, kartu dashboard, input |
| `--color-adyen-warm` | `#F6F5F4` | Latar section bento grid & background dashboard |
| `--color-adyen-midnight` | `#001222` | Teks utama, section alur gelap, footer, KTS, peringkat 1 |
| `--color-adyen-midnight-soft` | `#0A2239` | State aktif kartu pada latar gelap |
| `--color-adyen-green` | `#00D16A` | Aksen tunggal brand: CTA primer, indikator aktif, banner penutup |
| `--color-adyen-green-dark` | `#00A854` | Teks/label hijau di atas latar putih |
| `--color-adyen-muted` | `#52606D` | Teks sekunder |
| `--color-adyen-line` | `#E2E5E8` | *Hairline border* 1px pada latar terang |

## 2. Tipografi & Komponen

- **Font Utama:** `Plus Jakarta Sans` (`@nuxt/fonts`).
- **Font Monospace:** `JetBrains Mono` (`.mono-eyebrow`) untuk micro-label kapital, ID, header tabel, dan badge status.
- **Arabic Display:** `Amiri` hanya untuk kaligrafi *Bismillah* / wordmark Arab.
- **LanguageSwitcher:** Komponen hairline minimalis `ID | EN` tanpa bendera dekoratif agar tetap serasi dengan estetika Adyen.
- **Aturan Anti-AI Slop:** Tanpa `backdrop-filter: blur()` berat, tanpa neon gradient, tanpa drop shadow berlebihan, radius terkendali (`6px`–`8px`), ikon konsisten `i-lucide-*`.
