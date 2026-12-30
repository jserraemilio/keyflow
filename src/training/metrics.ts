import { activeTime, type Session } from './engine'

export function metrics(s: Session, now: number) {
  const ms = activeTime(s, now)
  const errors = s.attempts.length - s.position
  const accuracy = s.attempts.length ? (100 * s.position) / s.attempts.length : null
  const wpm = ms >= 1000 ? (s.position * 12000) / ms : null
  return { ms, errors, accuracy, wpm, best: s.best }
}
export type CharacterStats = {
  character: string
  correct: number
  errors: number
  confusions: Record<string, number>
  intervals: number
  totalMs: number
}
export function summarize(s: Session) {
  const counts = new Map<string, CharacterStats>()
  for (const { expected, typed, intervalMs } of s.attempts) {
    const row: CharacterStats = counts.get(expected) ?? {
      character: expected,
      correct: 0,
      errors: 0,
      confusions: {},
      intervals: 0,
      totalMs: 0,
    }
    if (expected === typed) row.correct++
    else {
      row.errors++
      row.confusions[typed] = (row.confusions[typed] ?? 0) + 1
    }
    if (intervalMs !== null) {
      row.intervals++
      row.totalMs += intervalMs
    }
    counts.set(expected, row)
  }
  return [...counts.values()].sort((a, b) => b.errors - a.errors)
}

export function formatTime(ms: number) {
  const seconds = Math.floor(ms / 1000)
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
}
export function percent(n: number | null) {
  return n === null ? '—' : n.toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' %'
}
