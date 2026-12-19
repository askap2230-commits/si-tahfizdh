// UNIX module 6/6: Adaptive thinking delay & smooth chunked typewriter pacing
// Modul UNIX 6/6: Jeda berpikir adaptif & ritme animasi mengetik halus sesuai kompleksitas

export interface TypingPlan {
  thinkMs: number
  chunkSize: number
  intervalMs: number
}

// Compute natural, snappy response pacing scaled by message length & query complexity
// Hitung jeda berpikir & kecepatan ketik natural yang proporsional dengan panjang jawaban
export function computeTypingPlan(queryText: string, answerText: string): TypingPlan {
  const answerLen = answerText.length
  const queryLen = queryText.trim().length
  const thinkMs = Math.min(620, Math.max(220, 180 + queryLen * 6 + (answerLen > 180 ? 120 : 0)))

  if (answerLen <= 90) {
    return { thinkMs, chunkSize: 3, intervalMs: 16 }
  }
  if (answerLen <= 220) {
    return { thinkMs, chunkSize: 5, intervalMs: 16 }
  }
  return { thinkMs, chunkSize: 7, intervalMs: 14 }
}

// Check user reduced-motion preference safely on client
// Periksa preferensi reduced-motion pengguna secara aman di sisi klien
export function prefersReducedMotion(): boolean {
  if (!import.meta.client || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
