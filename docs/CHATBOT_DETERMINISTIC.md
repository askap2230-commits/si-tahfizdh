# Panduan Chatbot Deterministik UNIX-Modular (v2.5.0)

Serambi Qur’an dilengkapi asisten lokal minimalis di **pojok kanan bawah** (`app/components/chatbot/AssistantWidget.vue`) tanpa kotak hijau, tanpa label teknis berlebihan, dan dilengkapi animasi **berpikir (*thinking dots*)** serta **mengetik adaptif (*chunked typewriter*)**.

Mesin berjalan **100% deterministik di browser (bukan AI LLM)** — **0 dependency npm baru**, tanpa API key, tanpa biaya, dan selalu berpegang pada fakta nyata website.

---

## 1. Arsitektur UNIX-Modular (`app/utils/chatbot/`)

Setiap modul memiliki **satu tanggung jawab murni** agar mudah diuji, diperbarui, dan bebas konflik:

```text
app/utils/chatbot/
├── normalize.ts     # Case folding, kamus slang ID/EN, compact zero-space & phonetic skeleton (an-nas/annas/anas, q->k, dh/dz->z, sh/sy->s)
├── stemmer.ts       # Stemmer Indonesia ringan (prinsip Sastrawi) & filter stopword
├── similarity.ts    # Damerau-Levenshtein, Jaro-Winkler, Character Trigram Jaccard & Okapi BM25
├── slots.ts         # Ekstraktor slot Frame GUS: 114 surah (tanpa spasi + bigram + fonetik + fuzzy), angka nilai, kelas, role
├── router.ts        # Hybrid Router: BM25 + fuzzy keyword + slot + Memory Frame + Reciprocal Rank Fusion (RRF)
└── typing.ts        # Jeda berpikir & ritme mengetik adaptif sesuai panjang/kompleksitas jawaban (patuh prefers-reduced-motion)
```

---

## 2. Referensi Ilmiah & Teknik yang Digunakan

1. **Jaro-Winkler Similarity** — Akurasi tinggi & latensi rendah untuk kata kunci pendek serta nama dengan awalan sama.
2. **Damerau-Levenshtein Distance** — Menghitung tukar huruf bersebelahan (*transposition*) sebagai 1 edit.
3. **Character Trigram Jaccard** — Tangguh menghadapi spasi hilang (*"suratalikhlas"*, *"alfatihah"*) dan typo berat.
4. **Okapi BM25** — Pembobotan relevansi kata kunci berbasis panjang dokumen agar intent pendek tidak selalu mengalahkan intent detail.
5. **Reciprocal Rank Fusion (RRF)** — `1 / (k + rank)` untuk menggabungkan peringkat leksikal & peringkat slot tanpa konflik skala skor.
6. **ELIZA + GUS / Minsky Frames** — *Keyword ranking*, *slot filling* (114 surah & daftar nilai), serta *Memory Frame* untuk konteks percakapan.
7. **Normalisasi Slang & Stemming Indonesia** — Prinsip Sastrawi & studi normalisasi teks non-formal Indonesia (*Rianto et al.*).

---

## 3. Penanganan Tanpa Spasi & Typo Ekstrem

| Input Pengguna | Terdeteksi Sebagai |
| :--- | :--- |
| `surat annas` / `annas` / `an nas` | **An-Nas** (#114, 6 ayat) |
| `alfatihah` / `suratalikhlas` / `adduha` | **Al-Fatihah** (#1), **Al-Ikhlas** (#112), **Ad-Dhuha** (#93) |
| `albaqoroh` / `almulk` / `yasin` | **Al-Baqarah** (#2, 286 ayat), **Al-Mulk** (#67, 30 ayat), **Yasin** (#36, 83 ayat) |
| `gmn cra uplod poto kts` | **Foto KTS & Supabase Storage** |
| `bdanya ziadah sma murojaah` | **Ziyadah vs Murajaah** |
| `hitung nili 80 85 90` | **Kalkulator nilai** → rata-rata 85, Jayyid jiddan, Lulus |
| `resep nasi goreng` | **Fallback jujur** (di luar cakupan website) |

---

## 4. Cara Menambah Pengetahuan Baru

Buka **`app/data/chatbotKnowledge.ts`** dan tambahkan 1 objek baru ke array **`CHATBOT_INTENTS`** (tanpa mengubah file `.vue` atau `router.ts`).
Mesin `useChatbot.ts` saat ini memuat **34 intent faktual dwibahasa (ID & EN)** plus handler live store (`live_stats`, `live_ranking`, `live_award`, `live_semester`, `surah_lookup`, `score_calculator`).
