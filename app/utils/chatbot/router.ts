// UNIX module 5/6: Hybrid Intent Router using BM25-IDF, fuzzy keywords, slots & Reciprocal Rank Fusion (RRF)
// Modul UNIX 5/6: Router intent hibrida memakai BM25-IDF, keyword fuzzy, slot & Reciprocal Rank Fusion (RRF)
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

const ANSWER_THRESHOLD = 0.36
const DISAMBIGUATE_THRESHOLD = 0.2
const RRF_K = 60

// Route normalized query to the best intent using multi-signal RRF fusion
// Arahkan query normal ke intent terbaik menggunakan fusi sinyal ganda RRF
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

  // Signal 1: Phrase + Exact/Fuzzy BM25 lexical scoring
  const lexicalList = intents.map((intent) => {
    let phraseBoost = 0
    for (const phrase of intent.phrases) {
      if (normalized.includes(phrase) || compactQuery.includes(toCompact(phrase))) {
        phraseBoost += 4.2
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

  // Signal 2: Slot & memory-frame scoring (Minsky / GUS Frame continuity)
  const frameList = intents.map((intent) => {
    let frameRaw = 0
    if (intent.id === 'surah_lookup' && slots.surah) frameRaw += 8.0 * slots.surahConfidence
    if (intent.id === 'score_calculator' && slots.numbers.length >= 2) frameRaw += 6.5
    if (intent.id === 'roles_overview' && slots.role && tokens.some(t => ['beda', 'akses', 'fitur', 'panel', 'portal', 'role'].includes(t))) {
      frameRaw += 2.2
    }
    if (lastIntentId && lastIntentId === intent.id && tokens.length <= 4 && lexicalList[0]!.raw < 2.2) {
      frameRaw += 1.2
    }
    return { intent, raw: frameRaw }
  }).sort((a, b) => b.raw - a.raw)

  // Reciprocal Rank Fusion (RRF) merges signals without incompatible scales
  // Fusi RRF menggabungkan dua sinyal peringkat tanpa konflik skala skor
  const rrfMap = new Map<string, number>()
  const lexMap = new Map<string, number>()
  const frameMap = new Map<string, number>()

  lexicalList.forEach((entry, rank) => {
    lexMap.set(entry.intent.id, entry.raw)
    if (entry.raw > 0) {
      rrfMap.set(entry.intent.id, (rrfMap.get(entry.intent.id) ?? 0) + 1 / (RRF_K + rank + 1))
    }
  })

  frameList.forEach((entry, rank) => {
    frameMap.set(entry.intent.id, entry.raw)
    if (entry.raw > 0) {
      rrfMap.set(entry.intent.id, (rrfMap.get(entry.intent.id) ?? 0) + 1.25 / (RRF_K + rank + 1))
    }
  })

  const maxRrf = 1 / (RRF_K + 1) + 1.25 / (RRF_K + 1)
  const ranked: RouteCandidate[] = intents.map((intent) => {
    const lex = lexMap.get(intent.id) ?? 0
    const frm = frameMap.get(intent.id) ?? 0
    const totalRaw = lex + frm
    const rrfNorm = (rrfMap.get(intent.id) ?? 0) / maxRrf
    const strengthNorm = Math.min(1, totalRaw / 4.2)
    const score = totalRaw <= 0 ? 0 : Math.min(1, strengthNorm * 0.72 + rrfNorm * 0.28)
    return { intent, score, confidence: Math.round(score * 100) }
  }).sort((a, b) => b.score - a.score)

  const top = ranked[0] ?? null
  if (!top || top.score < DISAMBIGUATE_THRESHOLD) {
    return { mode: 'fallback', top: null, candidates: [] }
  }

  // Direct confident answer when score clears threshold or slot strongly matches
  if (top.score >= ANSWER_THRESHOLD || (top.intent.id === 'surah_lookup' && slots.surah) || (top.intent.id === 'score_calculator' && slots.numbers.length >= 3)) {
    return { mode: 'answer', top, candidates: ranked.slice(0, 3) }
  }

  // Disambiguation only when moderately close candidates exist
  const close = ranked.filter(c => c.score >= DISAMBIGUATE_THRESHOLD * 0.75).slice(0, 3)
  return { mode: 'disambiguate', top, candidates: close }
}
