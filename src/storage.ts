import Dexie, { type Table } from 'dexie'
import { layoutId } from './keyboard/layout'
import { advance, rebuild, type Progress } from './training/progress'
import { presets } from './training/assistance'
import { metrics, summarize, type CharacterStats } from './training/metrics'
import { type Session } from './training/engine'

export const defaults = {
  id: 'local',
  layout: layoutId,
  lesson: 0,
  exercise: 0,
  ...presets.Aprendizaje,
  spaces: true,
}
export type Preferences = typeof defaults
type Result = ReturnType<typeof metrics> & {
  lesson: number
  exercise: number
  finished: number
  characters: CharacterStats[]
}

class TrainingDB extends Dexie {
  preferences!: Table<Preferences, string>
  progress!: Table<Progress, number>
  results!: Table<Result, number>
  characters!: Table<CharacterStats, string>
  constructor() {
    super('keyflow')
    this.version(1).stores({
      preferences: 'id',
      progress: 'lesson',
      results: '++id,lesson,finished',
      characters: 'character',
    })
    this.version(2)
      .stores({ progress: 'lesson' })
      .upgrade(async (tx) => {
        const records: Result[] = await tx.table('results').toArray()
        const progress = tx.table('progress')
        await progress.clear()
        await progress.bulkPut(rebuild(records))
        await tx
          .table('preferences')
          .toCollection()
          .modify((p) => {
            p.keyboard = true
            p.instruction = p.hints ?? true
            p.hands = p.instruction
            p.errors = true
          })
      })
  }
}
export const db = new TrainingDB()
export async function load() {
  const [prefs, progress] = await Promise.all([
    db.preferences.get(defaults.id),
    db.progress.toArray(),
  ])
  return { prefs: { ...defaults, ...prefs }, progress }
}
export async function save(s: Session, lesson: number, exercise: number) {
  const characters = summarize(s)
  const score = metrics(s, 0)
  await db.transaction('rw', db.results, db.characters, db.progress, async () => {
    await db.results.add({ ...score, lesson, exercise, finished: Date.now(), characters })
    const previous = await db.progress.get(lesson)
    await db.progress.put(
      advance(lesson, exercise, { accuracy: score.accuracy!, wpm: score.wpm }, previous),
    )
    for (const stats of characters) {
      const total = await db.characters.get(stats.character)
      if (!total) {
        await db.characters.put(stats)
        continue
      }
      for (const field of ['correct', 'errors', 'intervals', 'totalMs'] as const)
        total[field] += stats[field]
      for (const [key, count] of Object.entries(stats.confusions)) {
        total.confusions[key] = (total.confusions[key] ?? 0) + count
      }
      await db.characters.put(total)
    }
  })
}
