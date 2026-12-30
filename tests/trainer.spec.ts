import { test, expect, type Page } from '@playwright/test'
import { lessons } from '../src/training/lessons'

const assets = 'docs/devlog/assets/v0.1.0/'
const shot = async (page: Page, name: string) => {
  if (process.env.CAPTURE) await page.screenshot({ path: assets + name + '.png' })
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('/')
  await expect(page.getByRole('textbox')).toBeFocused()
  await page.evaluate(() => document.fonts.ready)
})
test('practice, strict errors, pause, completion, repetition, local history', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const progress = page.getByRole('progressbar')
  const text = lessons[0].drills[0]
  await expect(page.locator('.cap')).toHaveCount(54)
  await expect(page.locator('.target')).toHaveAttribute('data-code', 'KeyF')
  await shot(page, 'training')
  if (process.env.CAPTURE)
    await page.locator('.board').screenshot({ path: assets + 'keyboard.png' })
  await page.keyboard.type(text.slice(0, 12), { delay: 240 })
  await expect(progress).toHaveAttribute('aria-valuenow', '12')
  await shot(page, 'running')
  await page.keyboard.press('a')
  await expect(page.locator('.wrong')).toHaveAttribute('data-code', 'KeyA')
  await expect(progress).toHaveAttribute('aria-valuenow', '12')
  await expect(page.getByRole('status')).toContainText('Has pulsado a')
  await shot(page, 'error')
  await button('Pausar').click()
  await page.keyboard.press('j')
  await expect(progress).toHaveAttribute('aria-valuenow', '12')
  await page.locator('.practice').getByRole('button', { name: 'Continuar' }).click()
  await page.keyboard.type(text.slice(12), { delay: 220 })
  await expect(page.getByRole('region', { name: 'Resultados' })).toContainText('96,2 %')
  await shot(page, 'results')
  await button('Repetir').click()
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await page.keyboard.type(text)
  await expect(page.getByText('¡Lección superada!')).toBeVisible()
  await button('Continuar').click()
  await expect(page.getByRole('heading')).toContainText('Dedos corazón')
  await page.getByRole('switch').click()
  await page.reload()
  await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByRole('heading')).toContainText('Dedos corazón')
  await button('Lecciones').click()
  await expect(page.getByText('1 de 6 superadas', { exact: false })).toBeVisible()
  await expect(page.getByText('2 ejercicios completados')).toBeVisible()
  const stats = await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve) => {
      const open = indexedDB.open('keyflow')
      open.onsuccess = () => resolve(open.result)
    })
    const request = database.transaction('characters').objectStore('characters').getAll()
    return await new Promise<Array<{ errors: number }>>((resolve) => {
      request.onsuccess = () => resolve(request.result)
    })
  })
  expect(stats.reduce((sum, c) => sum + c.errors, 0)).toBe(1)
})
test('held keys and modifiers, storage outside the field, blur, reset', async ({ page }) => {
  const bar = page.getByRole('progressbar')
  await page.keyboard.press('Shift')
  await page.keyboard.down('f')
  await page.keyboard.down('f')
  await expect(page.locator('.pressed')).toHaveCount(1)
  await page.keyboard.up('f')
  await expect(bar).toHaveAttribute('aria-valuenow', '1')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.getByText('Ejercicio en pausa')).toBeVisible()
  await page.getByRole('button', { name: 'Reiniciar' }).click()
  await expect(bar).toHaveAttribute('aria-valuenow', '0')
  await page.getByRole('button', { name: 'Preferencias' }).click()
  await page.keyboard.type('fff')
  await page.getByRole('button', { name: 'Cerrar' }).click()
  await expect(bar).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByRole('textbox')).toBeFocused()
})
test('free lesson selection, Spanish text, IME and focus mode', async ({ page }) => {
  await page.getByRole('button', { name: 'Lecciones' }).click()
  await page.getByRole('button', { name: /Meñiques/ }).click()
  await page.keyboard.type('aa ')
  await page.keyboard.insertText('ñ')
  const field = page.getByRole('textbox')
  await field.evaluate((el: HTMLTextAreaElement) => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    el.value = 'ñ'
    el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true, data: 'ñ' }))
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ñ' }))
    el.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'ñ' }))
  })
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5')
  await expect(page.locator('.stats')).toContainText('100 %')
  await page.getByRole('button', { name: 'Modo concentración' }).click()
  await expect(page.locator('footer')).toBeHidden()
  await expect(field).toBeFocused()
})
for (const [width, height] of [
  [1366, 768],
  [1536, 864],
  [1920, 1080],
  [2560, 1440],
  [390, 844],
]) {
  test('viewport ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height })
    await page.screenshot({ path: info.outputPath(width + '.png'), fullPage: true })
    const size = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.scrollHeight,
    ])
    expect(size[0]).toBe(width)
    if (width > 1000) expect(size[1]).toBe(height)
  })
}

test('all 18 drills can be selected and completed with Spanish text', async ({ page }) => {
  test.setTimeout(120000)
  for (const lesson of lessons) {
    await page.getByRole('button', { name: 'Lecciones', exact: true }).click()
    await page.getByRole('button', { name: new RegExp(lesson.title) }).click()
    for (const text of lesson.drills) {
      await page.getByRole('button', { name: 'Guía de la lección' }).click()
      await page.getByRole('button', { name: new RegExp(text) }).click()
      await expect(page.getByRole('textbox')).toBeFocused()
      await page.keyboard.insertText(text)
      await expect(page.locator('.results')).toContainText('100 %')
    }
  }
  await page.getByRole('button', { name: 'Lecciones', exact: true }).click()
  await expect(page.getByText('6 de 6 superadas', { exact: false })).toBeVisible()
})
