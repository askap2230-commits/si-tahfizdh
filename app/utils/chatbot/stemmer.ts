// UNIX module 2/6: Lightweight Sastrawi-inspired Indonesian stemmer & stopword filter
// Modul UNIX 2/6: Stemmer Indonesia ringan terinspirasi Sastrawi & filter stopword

// Low-signal stopwords kept out of BM25/keyword scoring
// Stopword ber-sinyal rendah yang dikecualikan dari skor BM25/kata kunci
const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'untuk', 'dengan', 'adalah', 'ada', 'pada',
  'ya', 'yah', 'sih', 'dong', 'nih', 'deh', 'kok', 'kan', 'pun', 'juga', 'atau', 'bisa',
  'saya', 'kamu', 'anda', 'kita', 'kami', 'mau', 'ingin', 'tanya', 'tolong', 'mohon',
  'kah', 'lah', 'min', 'admin', 'bot', 'kak', 'bang', 'mas', 'mbak', 'nya', 'yaa',
  'the', 'is', 'are', 'to', 'of', 'for', 'in', 'on', 'at', 'a', 'an', 'and', 'or', 'please', 'can', 'i', 'me', 'my',
])

// Strip common Indonesian particles, prefixes, and suffixes while preserving short roots
// Pangkas partikel, awalan, dan akhiran Indonesia dengan menjaga akar kata pendek
export function stemToken(token: string): string {
  if (token.length <= 4) return token
  let w = token

  w = w.replace(/(lah|kah|tah|pun)$/, '')
  if (w.length > 4) {
    w = w.replace(/(nya|ku|mu)$/, '')
  }

  if (w.length > 6) {
    if (w.startsWith('peng') && w.length > 7) w = w.slice(4)
    else if (w.startsWith('meng') && w.length > 7) w = w.slice(4)
    else if (w.startsWith('meny') && w.length > 7) w = `s${w.slice(4)}`
    else if (w.startsWith('men') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('mem') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('ber') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('ter') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('per') && w.length > 6) w = w.slice(3)
    else if (w.startsWith('di') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('ke') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('me') && w.length > 5) w = w.slice(2)
    else if (w.startsWith('pe') && w.length > 5) w = w.slice(2)
  }

  if (w.length > 5) {
    if (w.endsWith('kan') && w.length > 6) w = w.slice(0, -3)
    else if (w.endsWith('an') && w.length > 5) w = w.slice(0, -2)
  }

  return w.length >= 3 ? w : token
}

// Tokenize normalized text into stemmed root tokens
// Pecah teks normal menjadi daftar token akar kata
export function tokenize(normalized: string, dropStopwords = true): string[] {
  if (!normalized) return []
  return normalized
    .split(' ')
    .filter(Boolean)
    .filter(t => !dropStopwords || !STOPWORDS.has(t))
    .map(stemToken)
}

export function isStopword(token: string): boolean {
  return STOPWORDS.has(token)
}
