// Thin reactive chatbot orchestrator connecting UNIX-modular engine, live store & adaptive typing animation
// Orkestrator reaktif tipis penghubung engine UNIX-modular, data live & animasi mengetik adaptif
import {
  CHATBOT_INTENTS,
  CHATBOT_STARTER_IDS,
  type ChatbotIntent,
} from '~/data/chatbotKnowledge'
import { normalizeText } from '~/utils/chatbot/normalize'
import { tokenize } from '~/utils/chatbot/stemmer'
import { extractSlots, type ExtractedSlots } from '~/utils/chatbot/slots'
import { routeIntent } from '~/utils/chatbot/router'
import { computeTypingPlan, prefersReducedMotion } from '~/utils/chatbot/typing'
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
  fullText?: string
  tag?: string
  mode?: 'answer' | 'disambiguate' | 'fallback' | 'welcome'
  chips?: ChatbotChip[]
  isStreaming?: boolean
}

export function useChatbot() {
  const { locale, t } = useI18n()
  const store = useSerambiStore()
  const config = useRuntimeConfig()

  const isOpen = useState<boolean>('serambi-chatbot-open', () => false)
  const isThinking = useState<boolean>('serambi-chatbot-thinking', () => false)
  const isTyping = useState<boolean>('serambi-chatbot-typing', () => false)
  const messages = useState<ChatbotMessage[]>('serambi-chatbot-messages', () => [])
  const lastIntentId = useState<string | null>('serambi-chatbot-last-intent', () => null)
  const msgCounter = useState<number>('serambi-chatbot-seq', () => 1)
  const runToken = useState<number>('serambi-chatbot-run-token', () => 0)

  let activeTimer: ReturnType<typeof setTimeout> | null = null
  let activeInterval: ReturnType<typeof setInterval> | null = null

  const lang = computed<'id' | 'en'>(() => (locale.value === 'en' ? 'en' : 'id'))
  const minScore = computed(() => Number(config.public.minPassingScore || 75))

  function clearTimers(): void {
    if (activeTimer) {
      clearTimeout(activeTimer)
      activeTimer = null
    }
    if (activeInterval) {
      clearInterval(activeInterval)
      activeInterval = null
    }
  }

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
      tag: lang.value === 'en' ? 'Guide' : 'Panduan',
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

  function flushStreaming(): void {
    clearTimers()
    runToken.value += 1
    isThinking.value = false
    isTyping.value = false
    for (const msg of messages.value) {
      if (msg.isStreaming && msg.fullText !== undefined) {
        msg.text = msg.fullText
        msg.isStreaming = false
      }
    }
  }

  function resetConversation(): void {
    flushStreaming()
    messages.value = []
    lastIntentId.value = null
    ensureWelcome()
  }

  function resolveDynamicAnswer(intent: ChatbotIntent, slots: ExtractedSlots): string | null {
    const isEn = lang.value === 'en'

    switch (intent.dynamicHandler) {
      case 'surah_lookup': {
        if (!slots.surah) return null
        return isEn
          ? `Surah ${slots.surah.name} is surah #${slots.surah.index} in the Qur’an and has ${slots.surah.verseCount} verses.`
          : `Surah ${slots.surah.name} adalah surah ke-${slots.surah.index} dalam Al-Qur’an dengan jumlah ${slots.surah.verseCount} ayat.`
      }

      case 'score_calculator': {
        if (slots.numbers.length < 2) return null
        const nums = slots.numbers.slice(0, 3)
        const avg = nums.length === 3
          ? calculateRecitationAverage({ fluency: nums[0]!, tajweed: nums[1]!, makhraj: nums[2]! })
          : Math.round(nums.reduce((a, b) => a + b, 0) / nums.length)
        const predicate = getPredicateLabel(avg)
        const passed = avg >= minScore.value
        return isEn
          ? `From scores (${nums.join(', ')}), the rounded average is ${avg} — predicate ${predicate} (${passed ? `Passed ≥ ${minScore.value}` : `Below minimum ${minScore.value}`}).`
          : `Dari nilai (${nums.join(', ')}), rata-rata bulatnya adalah ${avg} — predikat ${predicate} (${passed ? `Lulus ≥ ${minScore.value}` : `Di bawah minimal ${minScore.value}`}).`
      }

      case 'live_stats': {
        if (!store.isLoaded.value) return null
        const totalStudents = store.students.value.length
        const totalRecitations = store.recitations.value.length
        const pendingCount = store.students.value.filter(s => s.promotionStatus === 'pending').length
        const activeSem = store.settings.value.activeSemester || (isEn ? 'not set' : 'belum diatur')
        return isEn
          ? `Live data: ${totalStudents} students, ${totalRecitations} recitation records, ${pendingCount} pending promotion requests, and active semester: ${activeSem}.`
          : `Data live saat ini: ${totalStudents} santri terdaftar, ${totalRecitations} setoran tercatat, ${pendingCount} pengajuan kenaikan menunggu, dan semester aktif: ${activeSem}.`
      }

      case 'live_ranking': {
        const top = store.rankingList.value.slice(0, 3)
        if (!top.length) return null
        const lines = top.map((s, idx) =>
          `${idx + 1}. ${s.name} (${s.rankingPoints.toFixed(1)} pts · avg ${s.averageScore}, ${s.newVerses} ${isEn ? 'new verses' : 'ayat baru'})`,
        )
        return isEn
          ? `Current Hall of Fame top ${top.length}:\n${lines.join('\n')}`
          : `Peringkat Hall of Fame teratas:\n${lines.join('\n')}`
      }

      case 'live_award': {
        const award = store.awardStudent.value
        if (!award) return null
        return isEn
          ? `Current Award recipient: ${award.name} (Class ${award.className}, Target Juz ${award.targetJuz}).`
          : `Penerima Award saat ini: ${award.name} (Kelas ${award.className}, Target Juz ${award.targetJuz}).`
      }

      case 'live_semester': {
        const sem = store.settings.value.activeSemester
        if (!sem) return null
        return isEn
          ? `The active semester is ${sem}.`
          : `Semester aktif saat ini adalah ${sem}.`
      }

      default:
        return null
    }
  }

  // Compute final response payload synchronously & deterministically
  // Hitung payload jawaban akhir secara sinkron & deterministik
  function buildReply(rawInput: string, forcedIntentId?: string): Omit<ChatbotMessage, 'id'> {
    const normalized = normalizeText(rawInput)
    const tokens = tokenize(normalized, true)
    const slots = extractSlots(rawInput, normalized)

    if (forcedIntentId) {
      const forced = CHATBOT_INTENTS.find(i => i.id === forcedIntentId)
      if (forced) {
        lastIntentId.value = forced.id
        const dynamicText = resolveDynamicAnswer(forced, slots)
        const followUps = (forced.followUps || [])
          .map(id => CHATBOT_INTENTS.find(i => i.id === id))
          .filter((i): i is ChatbotIntent => Boolean(i))
          .map(makeChipFromIntent)
        return {
          sender: 'bot',
          text: dynamicText || forced.answer[lang.value],
          tag: forced.tag[lang.value],
          mode: 'answer',
          chips: followUps,
        }
      }
    }

    const decision = routeIntent(CHATBOT_INTENTS, normalized, tokens, slots, lastIntentId.value)

    if (decision.mode === 'answer' && decision.top) {
      const intent = decision.top.intent
      lastIntentId.value = intent.id
      const dynamicText = resolveDynamicAnswer(intent, slots)
      const followUps = (intent.followUps || [])
        .map(id => CHATBOT_INTENTS.find(i => i.id === id))
        .filter((i): i is ChatbotIntent => Boolean(i))
        .map(makeChipFromIntent)

      return {
        sender: 'bot',
        text: dynamicText || intent.answer[lang.value],
        tag: intent.tag[lang.value],
        mode: 'answer',
        chips: followUps,
      }
    }

    if (decision.mode === 'disambiguate' && decision.candidates.length > 0) {
      return {
        sender: 'bot',
        text: t('chatbot.disambiguate'),
        tag: lang.value === 'en' ? 'Clarify' : 'Klarifikasi',
        mode: 'disambiguate',
        chips: decision.candidates.map(c => makeChipFromIntent(c.intent)),
      }
    }

    return {
      sender: 'bot',
      text: t('chatbot.fallback'),
      tag: lang.value === 'en' ? 'Info' : 'Info',
      mode: 'fallback',
      chips: getStarterChips(),
    }
  }

  // Deliver reply with adaptive thinking dots & smooth chunked typewriter animation
  // Kirim balasan dengan animasi berpikir & mengetik halus yang adaptif
  function deliverWithAnimation(queryText: string, reply: Omit<ChatbotMessage, 'id'>): void {
    flushStreaming()
    const myToken = runToken.value
    const fullText = reply.text

    if (!import.meta.client || prefersReducedMotion()) {
      messages.value.push({ id: nextId(), ...reply, isStreaming: false })
      return
    }

    const plan = computeTypingPlan(queryText, fullText)
    isThinking.value = true

    activeTimer = setTimeout(() => {
      if (myToken !== runToken.value) return
      isThinking.value = false
      isTyping.value = true

      const msgId = nextId()
      messages.value.push({
        id: msgId,
        sender: 'bot',
        text: '',
        fullText,
        tag: reply.tag,
        mode: reply.mode,
        chips: reply.chips,
        isStreaming: true,
      })

      let cursor = 0
      activeInterval = setInterval(() => {
        if (myToken !== runToken.value) {
          clearTimers()
          return
        }
        const target = messages.value.find(m => m.id === msgId)
        if (!target) {
          clearTimers()
          isTyping.value = false
          return
        }

        cursor = Math.min(fullText.length, cursor + plan.chunkSize)
        target.text = fullText.slice(0, cursor)

        if (cursor >= fullText.length) {
          target.isStreaming = false
          isTyping.value = false
          clearTimers()
        }
      }, plan.intervalMs)
    }, plan.thinkMs)
  }

  function sendMessage(rawInput: string): void {
    const text = rawInput.trim()
    if (!text) return
    ensureWelcome()
    flushStreaming()

    messages.value.push({ id: nextId(), sender: 'user', text })
    const reply = buildReply(text)
    deliverWithAnimation(text, reply)
  }

  function sendChip(chip: ChatbotChip): void {
    ensureWelcome()
    flushStreaming()

    messages.value.push({ id: nextId(), sender: 'user', text: chip.prompt })
    const reply = buildReply(chip.prompt, chip.id)
    deliverWithAnimation(chip.prompt, reply)
  }

  return {
    isOpen,
    isThinking,
    isTyping,
    messages,
    toggleOpen,
    close,
    resetConversation,
    sendMessage,
    sendChip,
    flushStreaming,
    buildReply,
  }
}
