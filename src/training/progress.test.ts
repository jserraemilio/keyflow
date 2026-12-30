import { test, expect } from 'vitest'
import { advance, passed, pending, rebuild, state } from './progress'
import { level, presets } from './assistance'
const score = { accuracy: 95, wpm: 1 }
test('a repeated pass earns only one mark, even after a later miss', () => {
  const first = advance(0, 0, score)
  const repeat = advance(0, 0, score, first)
  const low = advance(0, 0, { accuracy: 94.99, wpm: 99 }, repeat)
  expect(low.drills.map(state)).toEqual(['Superado', 'No iniciado', 'No iniciado'])
  expect(passed(low)).toBe(false)
  expect(first.drills[0]?.attempts).toBe(1)
  expect(low.drills[0]?.attempts).toBe(3)
})
test('out-of-order completion wraps within the lesson before advancing', () => {
  const third = advance(0, 2, score)
  const second = advance(0, 1, score, third)
  expect(pending([second], 0, 1)).toEqual({ lesson: 0, exercise: 0 })
  const all = advance(0, 0, score, second)
  expect(passed(all)).toBe(true)
  expect(pending([all], 0, 0)).toEqual({ lesson: 1, exercise: 0 })
  expect(pending([all], 5, 2)).toEqual({ lesson: 5, exercise: 0 })
})
test('migration accepts only valid scores and uses last score per exercise', () => {
  const rows = rebuild(
    [95, 92, 100, null, 101].map((accuracy, i) => ({
      lesson: 0,
      exercise: [0, 0, 1, 2, 2][i],
      accuracy,
      wpm: null,
    })),
  )
  expect(rows[0].drills[0]).toMatchObject({ attempts: 2, passed: true, last: { accuracy: 92 } })
  expect(rows[0].drills[2]).toBeNull()
  expect(passed(rows[0])).toBe(false)
})
test('presets derive from the individual flags', () => {
  for (const [name, value] of Object.entries(presets)) expect(level(value)).toBe(name)
  expect(level({ ...presets.Aprendizaje, hands: false })).toBe('Personalizado')
})
