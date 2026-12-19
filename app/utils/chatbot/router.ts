// UNIX module 7/8: Anti-cocoklogi hybrid intent router with live-vs-static priority & honest abstention
// Modul UNIX 7/8: Router intent hibrida anti-cocoklogi dengan prioritas live-vs-statis & abstensi jujur
import type { ChatbotIntent } from '~/data/chatbotKnowledge'
import { toCompact } from './normalize'
import { stemToken } from './stemmer'
import { bm25Score, fuzzyTokenMatch } from './similarity'
import type { ExtractedSlots } from './slots'

export interface RouteCandidate {
  intent: ChatbotIntent
  score: number
  confidence: number
}

export interface RouteDecision {
  mode: 'answer' | 'disambiguate' | 'fallback'
  top: RouteCandidate | null
  candidates: RouteCandidate[]
}

const MIN_RAW_EVIDENCE = 1.25
const ANSWER_THRESHOLD = 0.36
const DISAMBIGUATE_THRESHOLD = 0.28
const RRF_K = 60

// Route normalized query to the best intent with strict abstention against cocoklogi
// Arahkan query normal ke intent terbaik dengan abstensi ketat anti-cocoklogi
export function routeIntent(
  intents: readonly ChatbotIntent[],
  normalized: string,
  tokens: string[],
  slots: ExtractedSlots,
  lastIntentId: string | null,
): RouteDecision {
  if (!normalized) {
    return { mode: 'fallback', top: null, candidates: [] }
  }

  const compactQuery = toCompact(normalized)
  const avgDocLen = intents.reduce((acc, i) => acc + i.keywords.length, 0) / Math.max(1, intents.length)

  // Signal 1: Phrase + strict fuzzy BM25 lexical scoring (no interrogative noise)
  const lexicalList = intents.map((intent) => {
    let phraseBoost = 0
    for (const phrase of intent.phrases) {
      if (normalized.includes(phrase) || (phrase.length >= 6 && compactQuery.includes(toCompact(phrase)))) {
        phraseBoost += 4.5
      }
    }

    const matchedWeights: number[] = []
    for (const kw of intent.keywords) {
      const stemmedKw = stemToken(kw.term)
      let best = 0
      for (const tok of tokens) {
        best = Math.max(best, fuzzyTokenMatch(tok, stemmedKw))
      }
      if (best > 0) {
        matchedWeights.push(best * kw.weight)
      }
    }

    const bm25 = bm25Score(matchedWeights, intent.keywords.length, avgDocLen)
    return { intent, raw: phraseBoost + bm25 }
  }).sort((a, b) => b.raw - a.raw)

  const bestLexRaw = lexicalList[0]?.raw ?? 0

  // Signal 2: Slot, live-vs-static priority & STRICT follow-up memory frame
  const frameList = intents.map((intent) => {
    let frameRaw = 0
    const isLiveHandler = Boolean(intent.dynamicHandler && intent.dynamicHandler.startsWith('live_'))

    if (intent.id === 'surah_lookup' && slots.surah) {
      frameRaw += 8.5 * slots.surahConfidence
    }
    if (intent.id === 'score_calculator' && slots.numbers.length >= 2) {
      frameRaw += 7.0
    }

    // Live-vs-static disambiguation: "peringkat saat ini" -> live_ranking, NOT static hall_of_fame!
    if (isLiveHandler && slots.isLiveQuery) {
      const ownLex = lexicalList.find(x => x.intent.id === intent.id)?.raw ?? 0
      if (ownLex > 0.6) {
        frameRaw += 3.8
      }
    }
    if (intent.id === 'live_students' && (slots.classLevel || slots.classQuery)) {
      frameRaw += 3.6
    }

    // Strict Memory Frame: ONLY continue previous intent on explicit follow-up cues
    // Memory Frame ketat: HANYA lanjutkan intent sebelumnya jika ada sinyal lanjutan eksplisit
    if (slots.isFollowUpCue && lastIntentId && lastIntentId === intent.id && bestLexRaw < 2.0) {
      frameRaw += 1.6
    }

    return { intent, raw: frameRaw }
  }).sort((a, b) => b.raw - a.raw)

  // Reciprocal Rank Fusion ONLY for candidates with real evidence (prevents weak-match inflation)
  // Fusi RRF HANYA untuk kandidat dengan bukti nyata (mencegah inflasi skor palsu)
  const rrfMap = new Map<string, number>()
  const rawMap = new Map<string, number>()

  lexicalList.forEach((entry, rank) => {
    rawMap.set(entry.intent.id, (rawMap.get(entry.intent.id) ?? 0) + entry.raw)
    if (entry.raw >= MIN_RAW_EVIDENCE) {
      rrfMap.set(entry.intent.id, (rrfMap.get(entry.intent.id) ?? 0) + 1 / (RRF_K + rank + 1))
    }
  })

  frameList.forEach((entry, rank) => {
    rawMap.set(entry.intent.id, (rawMap.get(entry.intent.id) ?? 0) + entry.raw)
    if (entry.raw >= MIN_RAW_EVIDENCE) {
      rrfMap.set(entry.intent.id, (rrfMap.get(entry.intent.id) ?? 0) + 1.35 / (RRF_K + rank + 1))
    }
  })

  const maxRrf = 1 / (RRF_K + 1) + 1.35 / (RRF_K + 1)
  const rankedWithRaw = intents.map((intent) => {
    const totalRaw = rawMap.get(intent.id) ?? 0
    if (totalRaw < MIN_RAW_EVIDENCE) {
      return { intent, score: 0, confidence: 0, raw: totalRaw }
    }
    const rrfNorm = (rrfMap.get(intent.id) ?? 0) / maxRrf
    const strengthNorm = Math.min(1, totalRaw / 8.5)
    const score = Math.min(1, strengthNorm * 0.78 + rrfNorm * 0.22)
    return { intent, score, confidence: Math.round(score * 100), raw: totalRaw }
  }).sort((a, b) => b.score - a.score || b.raw - a.raw)

  const ranked: RouteCandidate[] = rankedWithRaw.map(({ intent, score, confidence }) => ({ intent, score, confidence }))

  const top = ranked[0] ?? null
  if (!top || top.score < DISAMBIGUATE_THRESHOLD) {
    return { mode: 'fallback', top: null, candidates: [] }
  }

  if (
    top.score >= ANSWER_THRESHOLD
    || (top.intent.id === 'surah_lookup' && slots.surah)
    || (top.intent.id === 'score_calculator' && slots.numbers.length >= 3)
  ) {
    return { mode: 'answer', top, candidates: ranked.slice(0, 3) }
  }

  const close = ranked.filter(c => c.score >= DISAMBIGUATE_THRESHOLD * 0.85).slice(0, 3)
  return { mode: 'disambiguate', top, candidates: close }
}
