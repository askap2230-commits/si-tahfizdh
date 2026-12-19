// Thin reactive chatbot orchestrator connecting 8-module UNIX engine, live DB entity linking & adaptive typing
// Orkestrator reaktif tipis penghubung engine UNIX 8-modul, entity linking DB live & animasi mengetik adaptif
import {
  CHATBOT_INTENTS,
  CHATBOT_STARTER_IDS,
  type ChatbotIntent,
} from '~/data/chatbotKnowledge'
import { normalizeText } from '~/utils/chatbot/normalize'
import { tokenize } from '~/utils/chatbot/stemmer'
import { linkLiveEntities } from '~/utils/chatbot/entities'
import {
  answerClassBreakdown,
  answerLiveAward,
  answerLiveRanking,
  answerLiveSemester,
  answerLiveStats,
  answerPassingSummary,
  answerPendingPromotions,
  answerRecentRecitations,
  answerStudentComparison,
  answerStudentList,
  answerStudentProfile,
  answerTeacherList,
  answerTeacherProfile,
  type LiveDbContext,
} from '~/utils/chatbot/dbResponder'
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

  function getDbContext(): LiveDbContext {
    return {
      isLoaded: store.isLoaded.value,
      isLoading: store.isLoading.value,
      hasError: store.hasConnectionError.value,
      students: store.statsList.value,
      rankingList: store.rankingList.value,
      awardStudent: store.awardStudent.value
        ? store.statsList.value.find(s => s.id === store.awardStudent.value?.id) ?? null
        : null,
      // Strictly strip password before passing teachers into chatbot context
      // Hapus password sebelum data ustadz masuk ke konteks chatbot
      teachers: store.teachers.value.map(tr => ({ name: tr.name, username: tr.username })),
      recitations: store.recitations.value,
      activeSemester: store.settings.value.activeSemester,
      minScore: minScore.value,
      lang: lang.value,
    }
  }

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
    const ctx = getDbContext()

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

      case 'live_stats':
        return answerLiveStats(ctx)

      case 'live_ranking':
        return answerLiveRanking(ctx)

      case 'live_award':
        return answerLiveAward(ctx)

      case 'live_semester':
        return answerLiveSemester(ctx)

      case 'live_students':
        return answerStudentList(ctx, slots.classQuery || slots.classLevel)

      case 'live_teachers':
        return answerTeacherList(ctx)

      case 'live_recent_recitations':
        return answerRecentRecitations(ctx)

      case 'live_pending_promotions':
        return answerPendingPromotions(ctx)

      case 'live_class_breakdown':
        return answerClassBreakdown(ctx)

      case 'live_passing_summary':
        return answerPassingSummary(ctx)

      default:
        return null
    }
  }

  function followUpChips(intent: ChatbotIntent): ChatbotChip[] {
    return (intent.followUps || [])
      .map(id => CHATBOT_INTENTS.find(i => i.id === id))
      .filter((i): i is ChatbotIntent => Boolean(i))
      .map(makeChipFromIntent)
  }

  // Build unique disambiguation chip label even if two students share the exact same name & class
  // Bentuk label chip klarifikasi yang unik meski dua santri memiliki nama & kelas yang sama persis
  function buildStudentDisambigChip(
    allMatches: ReadonlyArray<{ entity: LiveDbContext['students'][number] }>,
    current: LiveDbContext['students'][number],
    isEn: boolean,
  ): ChatbotChip {
    const sameClassCount = allMatches.filter(
      m => m.entity.className.trim().toUpperCase() === current.className.trim().toUpperCase(),
    ).length
    const clsLabel = `${isEn ? 'Class' : 'Kelas'} ${current.className}`
    const extra = sameClassCount > 1 ? ` · Juz ${current.targetJuz} · #${current.id}` : ''
    const label = `${current.name} (${clsLabel}${extra})`
    return {
      id: `student:${current.id}`,
      label,
      prompt: label,
    }
  }

  // Compute final response payload synchronously & deterministically
  // Hitung payload jawaban akhir secara sinkron & deterministik
  function buildReply(rawInput: string, forcedIntentId?: string): Omit<ChatbotMessage, 'id'> {
    const normalized = normalizeText(rawInput)
    const tokens = tokenize(normalized, true)
    const slots = extractSlots(rawInput, normalized)
    const ctx = getDbContext()
    const isEn = lang.value === 'en'

    // Direct chip ID resolution: NEVER loop disambiguation when user clicks a specific student or teacher!
    // Resolusi langsung ID chip: TIDAK PERNAH loop klarifikasi saat user mengklik santri/ustadz spesifik!
    if (forcedIntentId?.startsWith('student:')) {
      const targetId = Number(forcedIntentId.slice('student:'.length))
      const found = ctx.students.find(s => s.id === targetId)
      if (found) {
        lastIntentId.value = 'live_students'
        return {
          sender: 'bot',
          text: answerStudentProfile(ctx, found, normalized),
          tag: isEn ? 'Live Data' : 'Data Live',
          mode: 'answer',
          chips: [
            { id: 'live_ranking', label: isEn ? 'Current leaderboard' : 'Peringkat saat ini', prompt: isEn ? 'current ranking' : 'peringkat saat ini' },
            { id: 'live_students', label: isEn ? 'All students' : 'Daftar santri', prompt: isEn ? 'list students' : 'daftar santri' },
          ],
        }
      }
    }

    if (forcedIntentId?.startsWith('teacher:')) {
      const targetUsername = forcedIntentId.slice('teacher:'.length).toLowerCase()
      const found = ctx.teachers.find(tr => tr.username.toLowerCase() === targetUsername)
      if (found) {
        lastIntentId.value = 'live_teachers'
        return {
          sender: 'bot',
          text: answerTeacherProfile(ctx, found),
          tag: isEn ? 'Live Data' : 'Data Live',
          mode: 'answer',
          chips: [
            { id: 'live_teachers', label: isEn ? 'All teachers' : 'Daftar Ustadz', prompt: isEn ? 'list teachers' : 'daftar ustadz' },
            { id: 'privacy_security', label: isEn ? 'Privacy & security' : 'Privasi & keamanan', prompt: isEn ? 'privacy security' : 'privasi keamanan' },
          ],
        }
      }
    }

    if (forcedIntentId) {
      const forced = CHATBOT_INTENTS.find(i => i.id === forcedIntentId)
      if (forced) {
        lastIntentId.value = forced.id
        const dynamicText = resolveDynamicAnswer(forced, slots)
        return {
          sender: 'bot',
          text: dynamicText || forced.answer[lang.value],
          tag: forced.tag[lang.value],
          mode: 'answer',
          chips: followUpChips(forced),
        }
      }
    }

    // Priority 0: Live Database Entity Linking (supports class narrowing: "azka 3a", "azka (Kelas 3A)", "azka vii")
    // Prioritas 0: Entity Linking Database Live (mendukung filter kelas: "azka 3a", "azka (Kelas 3A)", "azka vii")
    if (ctx.isLoaded) {
      const linked = linkLiveEntities(normalized, store.statsList.value, store.teachers.value, {
        rawInput,
        classQuery: slots.classQuery,
      })

      if (slots.isCompareQuery && linked.students.length >= 2) {
        lastIntentId.value = 'live_ranking'
        return {
          sender: 'bot',
          text: answerStudentComparison(ctx, linked.students[0]!.entity, linked.students[1]!.entity),
          tag: isEn ? 'Live Data' : 'Data Live',
          mode: 'answer',
          chips: [
            { id: 'live_ranking', label: isEn ? 'Current leaderboard' : 'Peringkat saat ini', prompt: isEn ? 'current ranking' : 'peringkat saat ini' },
            { id: 'live_stats', label: isEn ? 'Live statistics' : 'Statistik data live', prompt: isEn ? 'live stats' : 'statistik data live' },
          ],
        }
      }

      if (linked.isAmbiguousTeacher && (!linked.students.length || slots.role === 'teacher')) {
        return {
          sender: 'bot',
          text: isEn
            ? 'I found more than one teacher with a similar name. Which one do you mean?'
            : 'Saya menemukan beberapa Ustadz dengan nama yang mirip. Maksudmu yang mana?',
          tag: isEn ? 'Clarify' : 'Klarifikasi',
          mode: 'disambiguate',
          chips: linked.teachers.slice(0, 5).map(m => ({
            id: `teacher:${m.entity.username}`,
            label: m.entity.name,
            prompt: m.entity.name,
          })),
        }
      }

      if (linked.isAmbiguousStudent) {
        const subset = linked.students.slice(0, 5)
        return {
          sender: 'bot',
          text: isEn
            ? 'I found more than one student with a similar name. Which one do you mean?'
            : 'Saya menemukan beberapa santri dengan nama yang mirip. Maksudmu yang mana?',
          tag: isEn ? 'Clarify' : 'Klarifikasi',
          mode: 'disambiguate',
          chips: subset.map(m => buildStudentDisambigChip(subset, m.entity, isEn)),
        }
      }

      if (linked.teachers.length > 0 && (!linked.students.length || linked.teachers[0]!.score > linked.students[0]!.score || slots.role === 'teacher')) {
        lastIntentId.value = 'live_teachers'
        return {
          sender: 'bot',
          text: answerTeacherProfile(ctx, linked.teachers[0]!.entity),
          tag: isEn ? 'Live Data' : 'Data Live',
          mode: 'answer',
          chips: [
            { id: 'live_teachers', label: isEn ? 'All teachers' : 'Daftar Ustadz', prompt: isEn ? 'list teachers' : 'daftar ustadz' },
            { id: 'privacy_security', label: isEn ? 'Privacy & security' : 'Privasi & keamanan', prompt: isEn ? 'privacy security' : 'privasi keamanan' },
          ],
        }
      }

      if (linked.students.length > 0 && !(slots.surah && slots.surahConfidence >= 0.92 && /\b(surat|surah|ayat|verse)\b/.test(normalized))) {
        lastIntentId.value = 'live_students'
        return {
          sender: 'bot',
          text: answerStudentProfile(ctx, linked.students[0]!.entity, normalized),
          tag: isEn ? 'Live Data' : 'Data Live',
          mode: 'answer',
          chips: [
            { id: 'live_ranking', label: isEn ? 'Current leaderboard' : 'Peringkat saat ini', prompt: isEn ? 'current ranking' : 'peringkat saat ini' },
            { id: 'live_students', label: isEn ? 'All students' : 'Daftar santri', prompt: isEn ? 'list students' : 'daftar santri' },
          ],
        }
      }
    }

    const decision = routeIntent(CHATBOT_INTENTS, normalized, tokens, slots, lastIntentId.value)

    if (decision.mode === 'answer' && decision.top) {
      const intent = decision.top.intent
      lastIntentId.value = intent.id
      const dynamicText = resolveDynamicAnswer(intent, slots)
      return {
        sender: 'bot',
        text: dynamicText || intent.answer[lang.value],
        tag: intent.tag[lang.value],
        mode: 'answer',
        chips: followUpChips(intent),
      }
    }

    if (decision.mode === 'disambiguate' && decision.candidates.length > 0) {
      return {
        sender: 'bot',
        text: t('chatbot.disambiguate'),
        tag: isEn ? 'Clarify' : 'Klarifikasi',
        mode: 'disambiguate',
        chips: decision.candidates.map(c => makeChipFromIntent(c.intent)),
      }
    }

    return {
      sender: 'bot',
      text: t('chatbot.fallback'),
      tag: isEn ? 'Info' : 'Info',
      mode: 'fallback',
      chips: getStarterChips(),
    }
  }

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

  // Always preserve chip.id (including student:<id> and teacher:<username>) so clicks resolve immediately
  // Selalu teruskan chip.id (termasuk student:<id> & teacher:<username>) agar klik langsung terjawab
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
