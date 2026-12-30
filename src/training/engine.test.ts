import { expect, test } from 'vitest'
import { start, typeText, activeTime, pause, resume } from './engine'
import { metrics, summarize } from './metrics'
import { advance, lessons } from './lessons'
import { suppress } from './input'
import { positions } from '../keyboard/geometry'
import { layout, keyFor } from '../keyboard/layout'
import { finger, resting } from '../keyboard/fingers'

test('the first evaluated input starts the clock, including mistakes', () => {
  const s = start('f')
  expect(metrics(s, 20000)).toMatchObject({ ms: 0, wpm: null, accuracy: null })
  const a = typeText(s, 'j', 20000)
  expect(a).toMatchObject({ phase: 'running', position: 0 })
  expect(metrics(a, 20999)).toMatchObject({ ms: 999, wpm: null, accuracy: 0, errors: 1 })
})
test('completed characters count spaces and preserve corrected mistakes', () => {
  let s = typeText(start('f j'), 'ff', 10)
  expect(s.position).toBe(1)
  s = typeText(s, ' j', 6010)
  expect(s.phase).toBe('completed')
  expect(metrics(s, 9000)).toEqual({ wpm: 6, accuracy: 75, errors: 1, ms: 6000, best: 2 })
  expect(summarize(s)[0]).toMatchObject({
    character: ' ',
    errors: 1,
    correct: 1,
    confusions: { f: 1 },
  })
  expect(typeText(s, 'x', 9001)).toBe(s)
  expect(start(s.text)).toMatchObject({ position: 0, phase: 'ready', attempts: [], best: 0 })
})
test('pause and resume exclude inactive intervals even between mistakes', () => {
  let s = pause(typeText(start('fj'), 'f', 100), 1100)
  expect(typeText(s, 'j', 1200)).toBe(s)
  expect(activeTime(s, 4400)).toBe(1000)
  s = typeText(resume(s, 5100), 'h', 5400)
  expect(s.attempts.at(-1)?.intervalMs).toBe(1300)
  expect(s.streak).toBe(0)
  expect(resume(pause(start('xxx'), 0), 1).phase).toBe('ready')
})
test('normalizes committed composition, distinguishes case and punctuation', () => {
  const s = typeText(start('Ñá?'), 'ñÑa\u0301?', 0)
  expect(s).toMatchObject({ phase: 'completed', position: 3 })
  expect(s.attempts.map((a) => a.typed)).toEqual(['ñ', 'Ñ', 'á', '?'])
})
test('suppresses repeat and editing keys', () => {
  expect(suppress({ repeat: true, key: 'f' })).toBe(true)
  expect(suppress({ repeat: false, key: 'Backspace' })).toBe(true)
  expect(suppress({ repeat: false, key: 'ñ' })).toBe(false)
})
test('physical IDs, switch centres and mirrored thumbs are unique and complete', () => {
  expect(new Set(positions.map((p) => p.id)).size).toBe(54)
  expect(new Set(positions.map((p) => [p.x, p.y].join())).size).toBe(54)
  for (const hand of ['left', 'right']) {
    const half = positions.filter((p) => p.hand === hand)
    expect(half).toHaveLength(27)
    expect(
      half
        .filter((p) => p.row === 4)
        .map((p) => Math.abs(p.rotation))
        .sort((a, b) => a - b),
    ).toEqual([0, 15, 30])
    expect(new Set(half.slice(0, 6).map((p) => p.y)).size).toBe(3)
  }
})
test('Spanish layout, home positions and finger assignments', () => {
  expect(new Set(layout.map((k) => k.code)).size).toBe(54)
  expect(
    layout
      .filter((k) => resting(k.position))
      .map((k) => k.legends[0])
      .join(''),
  ).toBe('ASDFJKLÑ')
  expect(keyFor('Ñ')?.code).toBe('Semicolon')
  expect(keyFor('?')?.code).toBe('Minus')
  for (const [name, letters] of Object.entries({
    index: 'fgrtvb45jhuymn67',
    middle: 'dec3ki,8',
    ring: 'swx2lo.9',
    pinky: 'aqz1ñp0-<>',
    thumb: ' ',
  })) {
    for (const char of letters) expect(finger(keyFor(char)!.position)).toBe(name)
  }
})
test('every drill uses only characters introduced so far', () => {
  let allowed = ''
  for (const lesson of lessons) {
    allowed += lesson.keys
    expect(lesson.drills.length).toBeGreaterThanOrEqual(3)
    for (const drill of lesson.drills) for (const char of drill) expect(allowed).toContain(char)
  }
})
test('two consecutive qualifying results unlock a permanent achievement', () => {
  const first = advance(0, 0, 95)
  expect(first.passed).toBe(false)
  expect(advance(0, 1, 94.99, first).streak).toBe(0)
  const second = advance(0, 1, 100, first)
  expect(second.passed).toBe(true)
  expect(advance(0, 2, 80, second).passed).toBe(true)
})
