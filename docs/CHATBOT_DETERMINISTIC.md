# Panduan Chatbot Deterministik (ELIZA + Minsky Frames + NLU Indonesia)

Mulai **v2.4.0**, Serambi Qur’an dilengkapi asisten interaktif lokal yang muncul lewat tombol **FAB di pojok kanan bawah** (`app/components/chatbot/AssistantWidget.vue`).

Asisten ini **100% deterministik (bukan AI LLM)** — tanpa API key, tanpa biaya, tanpa mengirim pesan ke server eksternal, **0 dependency npm baru**, dan selalu berpegang pada fakta nyata aplikasi.

---

## 1. Landasan Arsitektur & Referensi

| Komponen | Konsep / Referensi | File |
| :--- | :--- | :--- |
| **Normalisasi Slang & Stemming** | Normalisasi teks non-formal & stemming Indonesia (prinsip Sastrawi / Rianto et al., *J. Big Data* 2021) | `app/utils/chatbotNlp.ts` |
| **Fuzzy Matching** | Jarak **Damerau-Levenshtein** untuk toleransi salah ketik (*"storan"*, *"al mulk"*, *"peringkt"*) | `app/utils/chatbotNlp.ts` |
| **Pattern & Keyword Rank** | **ELIZA** *(Joseph Weizenbaum, MIT)* — pembobotan frasa persis & kata kunci spesifik | `app/data/chatbotKnowledge.ts` |
| **Frame, Slot Filling & Memory** | **GUS Frame-based Dialog & Marvin Minsky Frames** *(Bobrow et al., Columbia CS)* — ekstraksi surah (114 surah), angka nilai, kelas, role, dan konteks giliran sebelumnya | `app/utils/chatbotNlp.ts` & `app/composables/useChatbot.ts` |
| **Confidence Router** | 3 jalur deterministik: **Answer** (`>= 0.56`), **Disambiguate** (`0.28–0.55`), **Fallback Jujur** (`< 0.28`) | `app/composables/useChatbot.ts` |

---

## 2. Kemampuan Utama (Faktual & Data Live)

1. **Seluruh Pengetahuan Website (22 Intent):** Sapaan, profil pondok, cara daftar/login, lupa password & kode pemulihan, perbedaan Santri & Ustadz, Ziyadah vs Murajaah, rumus penilaian & batas lulus (`MIN = 75`), input setoran ustadz, kenaikan semester, KTS & upload Supabase Storage (`student-photos`), troubleshooting RLS/bucket, Hall of Fame, ganti bahasa ID/EN, teknologi & deployment, serta privasi/keamanan.
2. **Lookup 114 Surah:** Contoh: *"berapa ayat surah Al-Mulk?"* atau *"al kahfi"* — langsung membaca `app/data/surah.ts`.
3. **Kalkulator Nilai Instan:** Contoh: *"hitung nilai 80 85 90"* — langsung memakai `calculateRecitationAverage()` dan `getPredicateLabel()` (`Mumtaz`, `Jayyid jiddan`, `Jayyid`, `Maqbul`) serta status lulus terhadap `minPassingScore`.
4. **Data Live Supabase:** Jumlah santri, catatan setoran, pengajuan pending, peringkat teratas Hall of Fame, penerima Award, dan semester aktif — langsung dari `useSerambiStore()`.

---

## 3. Cara Ekspansi di Masa Depan (Cukup 1 Objek!)

**DILARANG** menulis `if/else` panjang di komponen `.vue`. Untuk menambahkan pengetahuan atau fitur baru:

1. Buka **`app/data/chatbotKnowledge.ts`**.
2. Tambahkan 1 objek baru ke dalam array **`CHATBOT_INTENTS`**:

```ts
{
  id: 'export_report',
  label: { id: 'Cara unduh rapor', en: 'How to export report' },
  tag: { id: 'RAPOR', en: 'REPORT' },
  phrases: ['unduh rapor', 'export pdf', 'download report'],
  keywords: [
    { term: 'rapor', weight: 2.8 },
    { term: 'pdf', weight: 2.6 },
    { term: 'unduh', weight: 2.2 },
  ],
  answer: {
    id: 'Penjelasan faktual dalam Bahasa Indonesia...',
    en: 'Factual explanation in English...',
  },
  followUps: ['score_formula', 'live_stats'],
},
```

3. Simpan file — mesin `useChatbot.ts` dan UI `AssistantWidget.vue` otomatis mengenali, memberi skor, dan menampilkan chip follow-up barunya.
