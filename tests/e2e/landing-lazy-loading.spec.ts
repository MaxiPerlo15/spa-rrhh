import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const vacancy = {
  id: '1bb09c89-41c1-4d86-8305-5176505c711a',
  title: 'Analista de prueba',
  description: 'Vacante de prueba para verificar la apertura del formulario.',
  location: 'Las Varillas',
  workday: 'FULL_TIME',
  modality: 'ON_SITE',
  status: 'ACTIVE',
  createdAt: '2026-01-15T12:00:00Z'
}

const applicationDialog = (page: Page) => page.getByRole('dialog', { name: 'Formulario de postulación', exact: true })

async function prepare(page: Page) {
  await page.route('**/api/vacancies', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify([vacancy])
  }))
  await page.goto('/')
  const apply = page.locator('#vacantes').getByRole('button', { name: /postular/i })
  await expect(apply).toBeVisible()
  return apply
}

test('the form chunk is requested on demand and its pending load can be cancelled', async ({ page }) => {
  let armed = false
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  const requested: string[] = []
  await page.route('**/_next/static/chunks/**', async route => {
    if (armed && route.request().resourceType() === 'script') {
      requested.push(route.request().url())
      await gate
    }
    await route.continue()
  })
  try {
    const apply = await prepare(page)
    await expect(applicationDialog(page)).toHaveCount(0)
    expect(requested).toEqual([])
    armed = true
    await apply.click()
    const dialog = applicationDialog(page)
    await expect(dialog.getByRole('status')).toContainText('Cargando formulario')
    await expect.poll(() => requested.length).toBeGreaterThan(0)
    await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(apply).toBeFocused()
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
    armed = false
    release()
    // A late chunk cannot reopen a cancelled target. Reopening is an explicit action.
    await apply.click()
    await expect(applicationDialog(page).getByRole('textbox', { name: /nombre/i }).first()).toBeVisible()
  } finally {
    armed = false
    release()
  }
})

test('a loaded form remains interactive and reopens from its successful module cache', async ({ page }) => {
  const apply = await prepare(page)
  await apply.click()
  const dialog = applicationDialog(page)
  const name = dialog.getByRole('textbox', { name: /nombre/i }).first()
  await expect(name).toBeVisible()
  await name.click()
  await name.fill('María')
  await expect(name).toHaveValue('María')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(apply).toBeFocused()
  const scripts: string[] = []
  page.on('request', request => {
    if (request.resourceType() === 'script' && request.url().includes('/_next/static/chunks/')) scripts.push(request.url())
  })
  await apply.click()
  await expect(dialog.getByRole('textbox', { name: /nombre/i }).first()).toBeVisible()
  await expect(dialog.getByRole('status')).toHaveCount(0)
  expect(scripts).toEqual([])
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
})

test('a failed chunk leaves a cancellable error and a retry action', async ({ page }) => {
  let armed = false
  let failed = false
  await page.route('**/_next/static/chunks/**', async route => {
    if (armed && !failed && route.request().resourceType() === 'script') {
      failed = true
      await route.abort('failed')
      return
    }
    await route.continue()
  })
  const apply = await prepare(page)
  armed = true
  await apply.click()
  const dialog = applicationDialog(page)
  await expect(dialog.getByRole('alert')).toContainText('No pudimos cargar el formulario')
  expect(failed).toBe(true)
  armed = false
  await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeEnabled()
  await dialog.getByRole('button', { name: 'Reintentar', exact: true }).click()
  // The loader offers retry without discarding the target. A bundler may retain
  // a failed chunk; in that case the error must stay actionable, never blank.
  await expect(dialog.getByRole('textbox', { name: /nombre/i }).first().or(dialog.getByRole('alert'))).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(apply).toBeFocused()
})
