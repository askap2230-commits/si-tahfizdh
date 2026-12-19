// Deterministic symbolic-AI chatbot engine (ELIZA + Minsky Frames + Indonesian NLU)
// Mesin chatbot AI simbolik deterministik (ELIZA + Minsky Frames + NLU Indonesia)
import {
  CHATBOT_INTENTS,
  CHATBOT_STARTER_IDS,
  type ChatbotIntent,
} from '~/data/chatbotKnowledge'
import {
  extractSlots,
  fuzzyTokenMatch,
  normalizeText,
  stemToken,
  tokenize,
  type ExtractedSlots,
} from '~/utils/chatbotNlp'
import { calculateRecitationAverage, getPredicateLabel } from '~/utils/tahfizh'

export interface ChatbotChip {
  id: string
  label: string
  prompt: string
}

export interface ChatbotMessage {
  id: number
  sender: 'user' | 'bot'
  text: string
  tag?: string
  confidence?: number
  mode?: 'answer' | 'disambiguate' | 'fallback' | 'welcome'
  chips?: ChatbotChip[]
}

interface ScoredIntent {
  intent: ChatbotIntent
  score: number
  confidence: number
}

// Confidence thresholds for deterministic routing | Ambang keyakinan untuk routing deterministik
const HIGH_CONFIDENCE_THRESHOLD = 0.56
const MID_CONFIDENCE_THRESHOLD = 0.28

export function useChatbot() {
  const { locale, t } = useI18n()
  const store = useSerambiStore()
  const config = useRuntimeConfig()

  const isOpen = useState<boolean>('serambi-chatbot-open', () => false)
  const messages = useState<ChatbotMessage[]>('serambi-chatbot-messages', () => [])
  const lastIntentId = useState<string | null>('serambi-chatbot-last-intent', () => null)
  const msgCounter = useState<number>('serambi-chatbot-seq', () => 1)

  const lang = computed<'id' | 'en'>(() => (locale.value === 'en' ? 'en' : 'id'))
  const minScore = computed(() => Number(config.public.minPassingScore || 75))

  function nextId(): number {
    msgCounter.value += 1
    return msgCounter.value
  }

  function makeChipFromIntent(intent: ChatbotIntent): ChatbotChip {
    const label = intent.label[lang.value]
    return { id: intent.id, label, prompt: label }
  }

  function getStarterChips(): ChatbotChip[] {
    return CHATBOT_STARTER_IDS
      .map(id => CHATBOT_INTENTS.find(i => i.id === id))
      .filter((i): i is ChatbotIntent => Boolean(i))
      .map(makeChipFromIntent)
  }

  function ensureWelcome(): void {
    if (messages.value.length > 0) return
    messages.value.push({
      id: nextId(),
      sender: 'bot',
      text: t('chatbot.welcome'),
      tag: lang.value === 'en' ? 'LOCAL AI' : 'AI LOKAL',
      mode: 'welcome',
      chips: getStarterChips(),
    })
  }

  function toggleOpen(): void {
    isOpen.value = !isOpen.value
    if (isOpen.value) ensureWelcome()
  }

  function close(): void {
    isOpen.value = false
  }

  function resetConversation(): void {
    messages.value = []
    lastIntentId.value = null
    ensureWelcome()
  }

  // Score one intent against normalized text, stemmed tokens, slots, and memory frame
  // Beri skor satu intent terhadap teks normal, token akar, slot, dan frame memori
  function scoreIntent(
    intent: ChatbotIntent,
    normalized: string,
    tokens: string[],
    slots: ExtractedSlots,
  ): number {
    let raw = 0
    const maxPossible = Math.max(
      2.8,
      intent.keywords.reduce((acc, k) => acc + k.weight, 0) * 0.45,
    )

    // 1. Exact phrase boost (ELIZA highest-priority pattern) | Bonus frasa persis
    for (const phrase of intent.phrases) {
      if (normalized.includes(phrase)) {
        raw += 3.6
      }
    }

    // 2. Weighted fuzzy keyword matching | Pencocokan kata kunci berbobot & toleran typo
    for (const kw of intent.keywords) {
      const stemmedKw = stemToken(kw.term)
      let best = 0
      for (const tok of tokens) {
        best = Math.max(best, fuzzyTokenMatch(tok, stemmedKw))
      }
      raw += best * kw.weight
    }

    // 3. Slot-based domain boosts (Minsky / GUS Frame filling) | Bonus berbasis slot
    if (intent.id === 'surah_lookup' && slots.surah) raw += 5.0
    if (intent.id === 'score_calculator' && slots.numbers.length >= 2) raw += 4.8
    if (intent.id === 'roles_overview' && slots.role && tokens.some(t => ['beda', 'akses', 'fitur', 'panel', 'portal', 'role'].includes(t))) {
      raw += 1.8
    }

    // 4. Context memory frame continuity boost | Bonus kesinambungan konteks giliran sebelumnya
    if (lastIntentId.value && lastIntentId.value === intent.id && tokens.length <= 4) {
      raw += 0.35
    }

    return Math.min(1, raw / maxPossible)
  }

  // Execute live/computed dynamic response handlers | Jalankan handler dinamis data live/kalkulator
  function resolveDynamicAnswer(intent: ChatbotIntent, slots: ExtractedSlots): string | null {
    const isEn = lang.value === 'en'

    switch (intent.dynamicHandler) {
      case 'surah_lookup': {
        if (!slots.surah) return null
        return isEn
          ? `Surah ${slots.surah.name} is surah #${slots.surah.index} in the Qur’an and has ${slots.surah.verseCount} verses.`
          : `Surah ${slots.surah.name} adalah surah ke-${slots.surah.index} dalam Al-Qur’an dengan total ${slots.surah.verseCount} ayat.`
      }

      case 'score_calculator': {
        if (slots.numbers.length < 2) return null
        const nums = slots.numbers.slice(0, 3)
        const avg = nums.length === 3
          ? calculateRecitationAverage({ fluency: nums[0]!, tajweed: nums[1]!, makhraj: nums[2]! })
          : Math.round(nums.reduce((a, b) => a + b, 0) / nums.length)
        const predicate = getPredicateLabel(avg)
        const passed = avg >= minScore.value
        if (isEn) {
          return `From scores (${nums.join(', ')}), the rounded average is ${avg} — predicate ${predicate} (${passed ? `Passed ≥ ${minScore.value}` : `Below minimum ${minScore.value}`}).`
        }
        return `Dari nilai (${nums.join(', ')}), rata-rata bulatnya adalah ${avg} — predikat ${predicate} (${passed ? `Lulus ≥ ${minScore.value}` : `Di bawah batas minimal ${minScore.value}`}).`
      }

      case 'live_stats': {
        if (!store.isLoaded.value) return null
        const totalStudents = store.students.value.length
        const totalRecitations = store.recitations.value.length
        const pendingCount = store.students.value.filter(s => s.promotionStatus === 'pending').length
        const activeSem = store.settings.value.activeSemester || (isEn ? 'not set' : 'belum diatur')
        return isEn
          ? `Live data right now: ${totalStudents} students, ${totalRecitations} recitation records, ${pendingCount} pending promotion requests, and active semester: ${activeSem}.`
          : `Data live saat ini: ${totalStudents} santri terdaftar, ${totalRecitations} catatan setoran, ${pendingCount} pengajuan kenaikan menunggu tinjauan, dan semester aktif: ${activeSem}.`
      }

      case 'live_ranking': {
        const top = store.rankingList.value.slice(0, 3)
        if (!top.length) return null
        const lines = top.map((s, idx) =>
          `${idx + 1}. ${s.name} (${s.rankingPoints.toFixed(1)} pts · avg ${s.averageScore}, ${s.newVerses} ${isEn ? 'new verses' : 'ayat baru'})`,
        )
        return isEn
          ? `Current Hall of Fame top ${top.length}:\n${lines.join('\n')}`
          : `Peringkat Hall of Fame teratas saat ini:\n${lines.join('\n')}`
      }

      case 'live_award': {
        const award = store.awardStudent.value
        if (!award) return null
        return isEn
          ? `The current featured Award recipient is ${award.name} (Class ${award.className}, Target Juz ${award.targetJuz}).`
          : `Penerima Award saat ini adalah ${award.name} (Kelas ${award.className}, Target Juz ${award.targetJuz}).`
      }

      case 'live_semester': {
        const sem = store.settings.value.activeSemester
        if (!sem) return null
        return isEn
          ? `The current active semester is ${sem}.`
          : `Semester aktif saat ini adalah ${sem}.`
      }

      default:
        return null
    }
  }

  // Main deterministic inference pipeline | Pipeline inferensi deterministik utama
  function processMessage(rawInput: string): ChatbotMessage {
    const normalized = normalizeText(rawInput)
    const tokens = tokenize(normalized, true)
    const slots = extractSlots(rawInput, normalized)

    // Score all intents and sort descending | Beri skor seluruh intent dan urutkan menurun
    const scored: ScoredIntent[] = CHATBOT_INTENTS.map((intent) => {
      const score = scoreIntent(intent, normalized, tokens, slots)
      return { intent, score, confidence: Math.round(score * 100) }
    }).sort((a, b) => b.score - a.score)

    const top = scored[0]
    const second = scored[1]

    // Short-circuit: high-signal direct slot matches (surah lookup or score calculator)
    // Jalan pintas: kecocokan slot kuat (lookup surah atau kalkulator nilai)
    if (slots.surah && (!top || top.score < HIGH_CONFIDENCE_THRESHOLD)) {
      const surahIntent = CHATBOT_INTENTS.find(i => i.id === 'surah_lookup')!
      lastIntentId.value = surahIntent.id
      return {
        id: nextId(),
        sender: 'bot',
        text: resolveDynamicAnswer(surahIntent, slots) || surahIntent.answer[lang.value],
        tag: surahIntent.tag[lang.value],
        confidence: 96,
        mode: 'answer',
        chips: (surahIntent.followUps || [])
          .map(id => CHATBOT_INTENTS.find(i => i.id === id))
          .filter((i): i is ChatbotIntent => Boolean(i))
          .map(makeChipFromIntent),
      }
    }

    if (slots.numbers.length >= 3 && (!top || top.score < HIGH_CONFIDENCE_THRESHOLD)) {
      const calcIntent = CHATBOT_INTENTS.find(i => i.id === 'score_calculator')!
      lastIntentId.value = calcIntent.id
      return {
        id: nextId(),
        sender: 'bot',
        text: resolveDynamicAnswer(calcIntent, slots) || calcIntent.answer[lang.value],
        tag: calcIntent.tag[lang.value],
        confidence: 94,
        mode: 'answer',
        chips: (calcIntent.followUps || [])
          .map(id => CHATBOT_INTENTS.find(i => i.id === id))
          .filter((i): i is ChatbotIntent => Boolean(i))
          .map(makeChipFromIntent),
      }
    }

    // 1. Confident answer | Jawaban yakin
    if (top && top.score >= HIGH_CONFIDENCE_THRESHOLD) {
      lastIntentId.value = top.intent.id
      const dynamicText = resolveDynamicAnswer(top.intent, slots)
      const followUps = (top.intent.followUps || [])
        .map(id => CHATBOT_INTENTS.find(i => i.id === id))
        .filter((i): i is ChatbotIntent => Boolean(i))
        .map(makeChipFromIntent)

      return {
        id: nextId(),
        sender: 'bot',
        text: dynamicText || top.intent.answer[lang.value],
        tag: top.intent.tag[lang.value],
        confidence: Math.min(99, Math.max(60, top.confidence)),
        mode: 'answer',
        chips: followUps,
      }
    }

    // 2. Disambiguation frame when unsure or close tie | Frame disambiguasi saat ragu / seri
    if (top && top.score >= MID_CONFIDENCE_THRESHOLD) {
      const options = [top, second, scored[2]]
        .filter((item): item is ScoredIntent => Boolean(item && item.score >= MID_CONFIDENCE_THRESHOLD * 0.75))
        .map(item => makeChipFromIntent(item.intent))

      return {
        id: nextId(),
        sender: 'bot',
        text: t('chatbot.disambiguate'),
        tag: lang.value === 'en' ? 'CLARIFY' : 'KLARIFIKASI',
        confidence: top.confidence,
        mode: 'disambiguate',
        chips: options,
      }
    }

    // 3. Honest factual fallback | Fallback jujur berbasis fakta
    return {
      id: nextId(),
      sender: 'bot',
      text: t('chatbot.fallback'),
      tag: lang.value === 'en' ? 'OUT OF SCOPE' : 'DI LUAR TOPIK',
      mode: 'fallback',
      chips: getStarterChips(),
    }
  }

  function sendMessage(rawInput: string): void {
    const text = rawInput.trim()
    if (!text) return
    ensureWelcome()

    messages.value.push({
      id: nextId(),
      sender: 'user',
      text,
    })

    const reply = processMessage(text)
    messages.value.push(reply)
  }

  function sendChip(chip: ChatbotChip): void {
    const directIntent = CHATBOT_INTENTS.find(i => i.id === chip.id)
    ensureWelcome()

    messages.value.push({
      id: nextId(),
      sender: 'user',
      text: chip.prompt,
    })

    if (directIntent) {
      lastIntentId.value = directIntent.id
      const slots = extractSlots(chip.prompt, normalizeText(chip.prompt))
      const dynamicText = resolveDynamicAnswer(directIntent, slots)
      const followUps = (directIntent.followUps || [])
        .map(id => CHATBOT_INTENTS.find(i => i.id === id))
        .filter((i): i is ChatbotIntent => Boolean(i))
        .map(makeChipFromIntent)

      messages.value.push({
        id: nextId(),
        sender: 'bot',
        text: dynamicText || directIntent.answer[lang.value],
        tag: directIntent.tag[lang.value],
        confidence: 99,
        mode: 'answer',
        chips: followUps,
      })
      return
    }

    messages.value.push(processMessage(chip.prompt))
  }

  return {
    isOpen,
    messages,
    toggleOpen,
    close,
    resetConversation,
    sendMessage,
    sendChip,
    processMessage,
  }
}
