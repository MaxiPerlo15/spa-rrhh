import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const vacancy = (index: number) => ({
  id: `1bb09c89-41c1-4d86-8305-5176505c71${String(index).padStart(2, '0')}`,
  title: `Analista de prueba ${index}`,
  description: 'Vacante de prueba para verificar la apertura del formulario.',
  location: 'Las Varillas', workday: 'FULL_TIME', modality: 'ON_SITE', status: 'ACTIVE',
  createdAt: '2026-01-15T12:00:00Z'
})
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Formulario de postulación', exact: true })

async function setup(page: Page, count: number | 'error') {
  await page.route('**/api/vacancies', route => count === 'error'
    ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: 'unavailable' }) })
    : route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Array.from({ length: count }, (_, i) => vacancy(i + 1))) }))
  await page.goto('/')
}

async function openSpontaneous(page: Page) {
  const cta = page.getByRole('button', { name: 'Enviar CV', exact: true })
  await expect(cta).toBeEnabled()
  await cta.click()
  const form = dialog(page)
  await expect(form.getByRole('heading', { name: /no encontrás una vacante/i })).toBeVisible()
  await expect(form.getByRole('textbox', { name: /nombre/i }).first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(form).toHaveCount(0)
  await expect(cta).toBeFocused()
}

test('4 offers retain the three-card preview and place future-CV invitation after view-all', async ({ page }) => {
  await setup(page, 4)
  const section = page.locator('#vacantes')
  await expect(section.getByRole('button', { name: /postularme/i })).toHaveCount(3)
  const allOffers = section.getByRole('link', { name: /ver todas las ofertas disponibles/i })
  await expect(allOffers).toHaveAttribute('href', '/ofertas-laborales')
  const heading = section.getByRole('heading', { name: '¿No encontraste una oferta para tu perfil?' })
  await expect(heading).toBeVisible()
  expect(await allOffers.evaluate(el => {
    const invitation = el.closest('#vacantes')!.querySelector('#spontaneous-cv-heading')
    return invitation !== null && (el.compareDocumentPosition(invitation) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
  })).toBeTruthy()
  await openSpontaneous(page)
})

test('one offer still shows the invitation and it opens spontaneous intake', async ({ page }) => {
  await setup(page, 1)
  await expect(page.locator('#vacantes').getByRole('button', { name: /postularme/i })).toHaveCount(1)
  const cta = page.getByRole('button', { name: 'Enviar CV', exact: true })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await cta.hover()
  await expect(cta).toHaveCSS('transform', 'none')
  await openSpontaneous(page)
})

test('empty, API-error, and pending offer states keep the invitation available', async ({ page }) => {
  await setup(page, 0)
  await expect(page.getByText(/no hay ofertas laborales disponibles/i)).toBeVisible()
  await openSpontaneous(page)

  await setup(page, 'error')
  await expect(page.getByText('Ocurrió un error al cargar vacantes.')).toBeVisible()
  await openSpontaneous(page)

  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/vacancies', async route => { await gate; await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }) })
  await page.reload()
  await expect(page.getByText('Cargando vacantes...')).toBeVisible()
  const cta = page.getByRole('button', { name: 'Enviar CV', exact: true })
  await expect(cta).toBeEnabled()
  await cta.click()
  await expect(dialog(page)).toBeVisible()
  release()
})

test('vacancy application remains associated with its selected listing', async ({ page }) => {
  await setup(page, 1)
  const apply = page.locator('#vacantes').getByRole('button', { name: /postularme/i })
  await apply.click()
  const form = dialog(page)
  await expect(form.getByText('Analista de prueba 1', { exact: true })).toBeVisible()
  await expect(form.getByRole('heading', { name: /no encontrás una vacante/i })).toHaveCount(0)
})
