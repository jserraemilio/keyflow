import { test, expect } from '@playwright/test'
import { lessons } from '../src/training/lessons'
test('upgrade an existing Dexie 1 database from recorded attempts only', async ({ page }) => {
  // Dexie maps version(1) to native IndexedDB version 10.
  await page.route('**/seed.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Fixture</title>' }),
  )
  await page.goto('/seed.html')
  const old = await page.evaluate(async () => {
    const results = [
      { id: 1, lesson: 0, exercise: 0, accuracy: 99, wpm: 20, finished: 300 },
      { id: 2, lesson: 0, exercise: 0, accuracy: 96, wpm: 23, finished: 500 },
      { id: 3, lesson: 0, exercise: 2, accuracy: 80, wpm: 27, finished: 600 },
    ]
    const prefs = {
      id: 'local',
      layout: 'silakka54-qwerty-es-base',
      lesson: 0,
      exercise: 0,
      hints: false,
      colors: false,
      spaces: false,
    }
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('keyflow', 10)
      request.onupgradeneeded = () => {
        const db = request.result
        db.createObjectStore('preferences', { keyPath: 'id' }).put(prefs)
        const progress = db.createObjectStore('progress', { keyPath: 'lesson' })
        progress.put({ lesson: 0, exercise: 0, streak: 2, passed: true, completed: 3 })
        progress.put({ lesson: 1, exercise: 1, streak: 2, passed: true, completed: 2 })
        const history = db.createObjectStore('results', { keyPath: 'id', autoIncrement: true })
        history.createIndex('lesson', 'lesson')
        history.createIndex('finished', 'finished')
        for (const result of results) history.put(result)
        db.createObjectStore('characters', { keyPath: 'character' }).put({
          character: 'a',
          correct: 4,
        })
      }
      request.onsuccess = () => {
        request.result.close()
        resolve()
      }
      request.onerror = () => reject(request.error)
    })
    return { results, prefs }
  })
  await page.goto('/')
  await expect(page.getByRole('textbox')).toBeFocused()
  await expect(page.locator('[role="alert"]')).toHaveCount(0)
  const snapshot = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open('keyflow')
      open.onsuccess = () => resolve(open.result)
    })
    const rows = async (table: string) =>
      new Promise<unknown[]>((resolve) => {
        const request = db.transaction(table).objectStore(table).getAll()
        request.onsuccess = () => resolve(request.result)
      })
    return {
      version: db.version,
      prefs: await rows('preferences'),
      results: await rows('results'),
      characters: await rows('characters'),
    }
  })
  expect(snapshot.version).toBe(20)
  expect(snapshot.results).toEqual(old.results)
  expect(snapshot.prefs[0]).toMatchObject({ ...old.prefs, hands: false, instruction: false })
  expect(snapshot.characters).toEqual([{ character: 'a', correct: 4 }])
  await page.getByRole('button', { name: 'Lecciones', exact: true }).click()
  await expect(page.getByText(/0 de 6 superadas/)).toBeVisible()
  await expect(page.locator('.course-row .pass')).toHaveCount(1)
  await expect(page.locator('.course-row .tried')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await page.keyboard.insertText(lessons[0].drills[0])
  await expect(page.locator('.comparison')).toContainText('96 %')
  await expect(page.locator('.comparison')).toContainText('23 WPM')
})
