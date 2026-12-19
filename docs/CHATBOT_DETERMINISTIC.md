# Asisten Deterministik Serambi Qur’an (v2.6.0)

Asisten di pojok kanan bawah (`app/components/chatbot/AssistantWidget.vue`) adalah **mesin AI deterministik lokal 8-modul bergaya UNIX** — **bukan LLM**, tanpa API key, tanpa server AI eksternal, dan **0 dependency npm baru**.

Pada **v2.6.0**, mesin ini ditingkatkan besar-besaran dengan **Live Database Gazetteer & Entity Linking**, **prioritas disambiguasi Live vs Statis**, dan **abstensi ketat anti-cocoklogi** agar tidak pernah mengarang jawaban atau salah menebak seperti pada versi sebelumnya.

---

## Arsitektur Pipeline 8 Modul (`app/utils/chatbot/`)

| # | Modul | Tanggung Jawab Tunggal (UNIX Philosophy) |
|---|---|---|
| 1 | `normalize.ts` | Normalisasi huruf, kamus slang/typo Indonesia (`syp`, `gmn`, `uplod`, `poto`, `kls`, `skrg`, `dft`, `vs`, `surt`), `toCompact()`, `toPhoneticSkeleton()` (`dh -> d`), dan `stripArabicArticle()`. |
| 2 | `stemmer.ts` | Stemmer Indonesia ringan terinspirasi Sastrawi + pemisahan `INTERROGATIVE_WORDS` (`siapa`, `apa`, `kenapa`, `bagaimana`, `dimana`, `kapan`, `berapa`) dari token BM25 agar kata tanya tidak memicu cocoklogi. |
| 3 | `similarity.ts` | Damerau-Levenshtein, Jaro-Winkler, Character Trigram Jaccard, BM25-IDF, dan `fuzzyTokenMatch()` ketat (tidak mengizinkan fuzzy cocoklogi pada kata pendek 4–5 huruf seperti `azka` atau `resep` vs `reset`). |
| 4 | `entities.ts` | **Live Database Gazetteer & Entity Linker**: membaca `students` & `teachers` dari state Supabase di memori tanpa query jaringan tambahan, mendukung nama lengkap/panggilan/username/fonetik, serta menandai nama ambigu. **Privasi ketat: field `password` ustadz selalu dibuang.** |
| 5 | `dbResponder.ts` | Generator jawaban faktual data live (ID & EN): profil santri, setoran terakhir santri, perbandingan 2 santri, profil/daftar ustadz (tanpa kredensial), daftar santri per kelas, sebaran kelas, ringkasan lulus vs remedial, pengajuan pending, setoran terbaru, Hall of Fame, Award, statistik, dan semester aktif. |
| 6 | `slots.ts` | Ekstraksi slot Frame GUS: 114 surah Al-Qur’an (fuzzy nama pendek tanpa `al-/an-` hanya aktif bila ada sinyal `surat/surah/ayat/juz` agar `"nasi"` tidak cocok dengan `An-Nashr` dan `"kelas"` tidak cocok dengan `Al-Qalam`), angka nilai, kelas `VII/VIII/IX`, peran, `isLiveQuery`, `isCompareQuery`, dan `isFollowUpCue`. |
| 7 | `router.ts` | Router hibrida anti-cocoklogi: `MIN_RAW_EVIDENCE = 1.25`, `DISAMBIGUATE_THRESHOLD = 0.28`, `ANSWER_THRESHOLD = 0.36`, tie-breaking berbasis `raw`, prioritas Live vs Statis saat ada sinyal temporal (`saat ini`, `sekarang`, `terbaru`, `daftar`), serta Memory Frame ketat yang hanya aktif pada kata lanjutan eksplisit (`kalau`, `terus`, `nah`, `misalnya`). |
| 8 | `typing.ts` | Rencana animasi berpikir (`isThinking`) dan *chunked typewriter streaming* (`isTyping`) yang adaptif terhadap panjang jawaban dan menghormati `prefers-reduced-motion`. |

---

## Basis Pengetahuan (`app/data/chatbotKnowledge.ts`)

- **42 intent faktual dwibahasa (ID & EN)**, termasuk 10 handler data live (`live_stats`, `live_ranking`, `live_award`, `live_semester`, `live_students`, `live_teachers`, `live_recent_recitations`, `live_pending_promotions`, `live_class_breakdown`, `live_passing_summary`).
- **2 handler kalkulasi & lookup:** `surah_lookup` (114 surah) dan `score_calculator` (2–3 angka nilai).
- **Prioritas Eksekusi di `useChatbot.ts`:**
  1. **Prioritas 0 — Live Entity Linking:** pertanyaan yang menyebut nama santri/ustadz terdaftar (`"siapa itu azka"`, `"nilai wildan"`, `"bandingkan azka dan wildan"`, `"ustadz ahmad"`).
  2. **Prioritas 1 — Slot Eksplisit:** cek 114 surah & kalkulator nilai.
  3. **Prioritas 2 — Hybrid Router (BM25 + Live Priority + Strict RRF).**
  4. **Prioritas 3 — Abstensi Jujur (`fallback`):** menolak pertanyaan di luar website tanpa cocoklogi.

---

## Aturan UI/UX & Keamanan (LOCKED)

- Tombol FAB sudut kanan bawah bulat minimalis `#001222`.
- **Dilarang menambahkan kotak/garis hijau (`#00d16a` / `#00a854`)**, label `ZERO LLM`, atau badge persentase confidence pada widget chatbot.
- **Dilarang menampilkan `teacher.password`**, recovery code, atau Secret Cloudflare Pages di respons chatbot mana pun.
- Menambah topik baru cukup menambahkan entri pada `CHATBOT_INTENTS` di `app/data/chatbotKnowledge.ts`.
