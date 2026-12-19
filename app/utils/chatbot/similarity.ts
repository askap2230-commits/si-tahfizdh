// UNIX module 3/6: String similarity metrics (Damerau-Levenshtein, Jaro-Winkler, Trigram Jaccard, BM25-IDF)
// Modul UNIX 3/6: Metrik kemiripan string (Damerau-Levenshtein, Jaro-Winkler, Trigram Jaccard, BM25-IDF)

// Damerau-Levenshtein distance (adjacent transposition counts as 1 edit)
// Jarak Damerau-Levenshtein (tukar huruf bersebelahan dihitung 1 edit)
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  for (let i = 0; i <= m; i++) dp[i]![0] = i
  for (let j = 0; j <= n; j++) dp[0]![j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2]![j - 2]! + cost)
      }
      dp[i]![j] = best
    }
  }
  return dp[m]![n]!
}

// Jaro-Winkler similarity (0..1) — excels on short keywords & proper names with prefix agreement
// Kemiripan Jaro-Winkler (0..1) — unggul untuk kata kunci pendek & nama dengan awalan sama
export function jaroWinkler(s1: string, s2: string): number {
  if (s1 === s2) return 1
  if (!s1.length || !s2.length) return 0

  const matchWindow = Math.max(0, Math.floor(Math.max(s1.length, s2.length) / 2) - 1)
  const s1Matches = new Array<boolean>(s1.length).fill(false)
  const s2Matches = new Array<boolean>(s2.length).fill(false)

  let matches = 0
  for (let i = 0; i < s1.length; i++) {
    const start = Math.max(0, i - matchWindow)
    const end = Math.min(i + matchWindow + 1, s2.length)
    for (let j = start; j < end; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue
      s1Matches[i] = true
      s2Matches[j] = true
      matches++
      break
    }
  }

  if (matches === 0) return 0

  let transpositions = 0
  let k = 0
  for (let i = 0; i < s1.length; i++) {
    if (!s1Matches[i]) continue
    while (!s2Matches[k]) k++
    if (s1[i] !== s2[k]) transpositions++
    k++
  }

  const m = matches
  const jaro = (m / s1.length + m / s2.length + (m - transpositions / 2) / m) / 3

  let prefix = 0
  const maxPrefix = Math.min(4, s1.length, s2.length)
  for (let i = 0; i < maxPrefix; i++) {
    if (s1[i] === s2[i]) prefix++
    else break
  }

  return jaro + prefix * 0.1 * (1 - jaro)
}

// Character trigram Jaccard similarity (robust against missing spaces & heavy typos)
// Kemiripan trigram karakter Jaccard (tangguh terhadap spasi hilang & typo berat)
export function trigramJaccard(a: string, b: string): number {
  const paddedA = `  ${a} `
  const paddedB = `  ${b} `
  const setA = new Set<string>()
  const setB = new Set<string>()

  for (let i = 0; i <= paddedA.length - 3; i++) setA.add(paddedA.slice(i, i + 3))
  for (let i = 0; i <= paddedB.length - 3; i++) setB.add(paddedB.slice(i, i + 3))

  let intersection = 0
  for (const gram of setA) {
    if (setB.has(gram)) intersection++
  }
  const union = setA.size + setB.size - intersection
  return union === 0 ? 0 : intersection / union
}

// Hybrid fuzzy token match score (0..1) combining exact, substring, Damerau-Levenshtein & Jaro-Winkler
// Skor pencocokan fuzzy hibrida (0..1) gabungan exact, substring, Damerau-Levenshtein & Jaro-Winkler
export function fuzzyTokenMatch(token: string, keyword: string): number {
  if (token === keyword) return 1.0
  if (token.length >= 4 && keyword.length >= 4 && (token.includes(keyword) || keyword.includes(token))) {
    return 0.88
  }
  if (token.length < 3 || keyword.length < 3) return 0

  const jw = jaroWinkler(token, keyword)
  if (jw >= 0.9) return 0.86

  const maxDist = Math.max(token.length, keyword.length) >= 8 ? 2 : 1
  const dist = damerauLevenshtein(token, keyword)
  if (dist <= maxDist) {
    return Math.max(jw * 0.9, dist === 1 ? 0.8 : 0.66)
  }

  if (token.length >= 5 && keyword.length >= 5) {
    const tri = trigramJaccard(token, keyword)
    if (tri >= 0.55) return tri * 0.82
  }
  return 0
}

// Compute simplified Okapi BM25 term contribution | Hitung kontribusi skor Okapi BM25 sederhana
export function bm25Score(
  matchedWeights: number[],
  docLength: number,
  avgDocLength: number,
  k1 = 1.2,
  b = 0.75,
): number {
  const normLen = 1 - b + b * (docLength / Math.max(1, avgDocLength))
  return matchedWeights.reduce((acc, w) => {
    if (w <= 0) return acc
    return acc + (w * (k1 + 1)) / (w + k1 * normLen)
  }, 0)
}
