import { goal, lessons } from './lessons'

export interface Score {
  accuracy: number
  wpm: number | null
}
export interface Drill {
  attempts: number
  passed: boolean
  last: Score
}
export interface Progress {
  lesson: number
  drills: (Drill | null)[]
}
export type Selection = { lesson: number; exercise: number }

export function advance(
  lesson: number,
  exercise: number,
  score: Score,
  previous?: Progress,
): Progress {
  const drills = previous ? [...previous.drills] : lessons[lesson].drills.map(() => null)
  const old = drills[exercise]
  drills[exercise] = {
    attempts: (old?.attempts ?? 0) + 1,
    passed: !!old?.passed || score.accuracy >= goal.accuracy,
    last: score,
  }
  return { lesson, drills }
}
export function passed(p?: Progress) {
  return !!p && p.drills.every((d) => d?.passed)
}
export function state(drill?: Drill | null) {
  return drill?.passed ? 'Superado' : drill ? 'Practicado' : 'No iniciado'
}
export function pending(
  progress: Progress[],
  lesson: number,
  exercise = -1,
): Selection | undefined {
  // Search the rest of the lesson, then wrap to missed drills before leaving it.
  for (let offset = 0; offset < lessons.length; offset++) {
    const i = (lesson + offset) % lessons.length
    const p = progress.find((row) => row.lesson === i)
    const length = lessons[i].drills.length
    for (let n = 0; n < length; n++) {
      const j = (n + (offset === 0 ? exercise + 1 : 0)) % length
      if (i === lesson && j === exercise) continue
      if (!p?.drills[j]?.passed) return { lesson: i, exercise: j }
    }
  }
}
export function rebuild(rows: (Selection & { accuracy: number | null; wpm: number | null })[]) {
  const history = new Map<number, Progress>()
  for (const { lesson, exercise, accuracy, wpm } of rows) {
    if (
      !Number.isInteger(lesson) ||
      !Number.isInteger(exercise) ||
      !lessons[lesson]?.drills[exercise]
    )
      continue
    if (
      typeof accuracy !== 'number' ||
      !Number.isFinite(accuracy) ||
      accuracy < 0 ||
      accuracy > 100
    )
      continue
    history.set(
      lesson,
      advance(lesson, exercise, { accuracy, wpm: wpm ?? null }, history.get(lesson)),
    )
  }
  return [...history.values()]
}
