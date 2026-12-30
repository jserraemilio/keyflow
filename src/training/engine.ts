export type Phase = 'ready' | 'running' | 'paused' | 'completed'
export type Attempt = {
  expected: string
  typed: string
  position: number
  activeMs: number
  intervalMs: number | null
}
export interface Session {
  text: string
  phase: Phase
  position: number
  elapsed: number
  since: number
  attempts: Attempt[]
  streak: number
  best: number
}

export function start(text: string): Session {
  return {
    text: text.normalize(),
    phase: 'ready',
    position: 0,
    elapsed: 0,
    since: 0,
    attempts: [],
    streak: 0,
    best: 0,
  }
}
export function activeTime(s: Session, now: number) {
  return s.elapsed + (s.phase === 'running' ? Math.max(0, now - s.since) : 0)
}
export function pause(s: Session, now: number): Session {
  if (s.phase === 'paused' || s.phase === 'completed') return s
  return { ...s, phase: 'paused', elapsed: activeTime(s, now) }
}
export function resume(s: Session, now: number): Session {
  return s.phase === 'paused'
    ? { ...s, phase: s.attempts.length ? 'running' : 'ready', since: now }
    : s
}

export function typeText(s: Session, text: string, now: number): Session {
  for (const typed of text.normalize()) {
    if (s.phase === 'completed' || s.phase === 'paused') break
    if (/\p{Cc}/u.test(typed)) continue
    const expected = s.text[s.position]
    const correct = typed === expected
    const position = s.position + Number(correct)
    const streak = correct ? s.streak + 1 : 0
    const activeMs = activeTime(s, now)
    const previous = s.attempts.at(-1)
    const attempt = {
      expected,
      typed,
      position: s.position,
      activeMs,
      intervalMs: previous ? activeMs - previous.activeMs : null,
    }
    s = {
      ...s,
      position,
      streak,
      best: Math.max(s.best, streak),
      attempts: [...s.attempts, attempt],
      phase: position === s.text.length ? 'completed' : 'running',
      elapsed: activeMs,
      since: now,
    }
  }
  return s
}
