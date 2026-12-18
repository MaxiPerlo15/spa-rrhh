import { expect, test } from '@playwright/test'

async function expectVisibleContent(page: import('@playwright/test').Page) {
  for (const id of ['inicio', 'vacantes', 'nosotros', 'servicios', 'proceso', 'empresas', 'preguntas-frecuentes', 'contacto']) {
    const section = page.locator(`#${id}`)
    await expect(section).toBeVisible()
    await expect(section).toHaveCSS('opacity', '1')
  }
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/vacancies', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: '[]'
  }))
})

test('editorial entrance is finite and never delays the message or actions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const hero = page.locator('#inicio')
  await expect(hero.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(hero.getByRole('button')).toHaveCount(3)
  const media = await hero.locator('img').evaluate(image => {
    const frame = image.parentElement!
    const style = getComputedStyle(frame)
    return {
      name: style.animationName,
      duration: parseFloat(style.animationDuration),
      iterations: style.animationIterationCount,
      opacity: style.opacity,
      keyframes: frame.getAnimations().flatMap(animation => animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes() : [])
    }
  })
  expect(media.name).not.toBe('none')
  expect(media.duration).toBeGreaterThan(0)
  expect(media.duration).toBeLessThanOrEqual(0.8)
  expect(media.iterations).toBe('1')
  expect(media.opacity).toBe('1')
  expect(media.keyframes.some(frame => String(frame.clipPath ?? '').includes('100%'))).toBe(false)
  const feedbackTransition = await hero.getByRole('button', { name: 'Soy una empresa', exact: true }).evaluate(button => getComputedStyle(button).transitionProperty)
  expect(feedbackTransition).toContain('transform')
  await expect(page.locator('nav').first().getByText('Recursos Humanos', { exact: true })).toHaveCSS('animation-name', 'none')
  await expectVisibleContent(page)
})

test('reduced motion removes spatial animation and smooth anchor scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const hero = page.locator('#inicio')
  const photo = await hero.locator('img').evaluate(image => {
    const style = getComputedStyle(image.parentElement!)
    return { animation: style.animationName, transform: style.transform, opacity: style.opacity }
  })
  expect(photo).toEqual({ animation: 'none', transform: 'none', opacity: '1' })
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  const employer = hero.getByRole('button', { name: 'Soy una empresa', exact: true })
  await employer.focus()
  await expect(employer).toBeFocused()
  await employer.hover()
  await expect(employer).toHaveCSS('transform', 'none')
  await page.evaluate(() => {
    const monitoredWindow = window as typeof window & { motionScrollCalls: ScrollBehavior[] }
    monitoredWindow.motionScrollCalls = []
    window.scrollTo = new Proxy(window.scrollTo, {
      apply(target, thisArg, args: unknown[]) {
        const options = args[0] as ScrollToOptions | undefined
        if (options && typeof options === 'object' && options.behavior) {
          monitoredWindow.motionScrollCalls.push(options.behavior)
        }
        return Reflect.apply(target, thisArg, args)
      }
    })
  })
  await employer.click()
  await expect.poll(() => page.evaluate(() => (window as typeof window & { motionScrollCalls: ScrollBehavior[] }).motionScrollCalls.length)).toBeGreaterThan(0)
  const calls = await page.evaluate(() => (window as typeof window & { motionScrollCalls: ScrollBehavior[] }).motionScrollCalls)
  expect(calls).toContain('auto')
  expect(calls).not.toContain('smooth')
  const menuToggle = page.getByRole('button', { name: 'Abrir menú', exact: true })
  if (await menuToggle.isVisible()) await menuToggle.click()
  const serviceLink = page.locator('nav').first().getByRole('link', { name: 'Servicios', exact: true })
  await serviceLink.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(serviceLink).toBeFocused()
  const underline = await serviceLink.evaluate(link => {
    const style = getComputedStyle(link, '::after')
    return {
      content: style.content,
      scale: new DOMMatrix(style.transform === 'none' ? undefined : style.transform).a,
      transitionProperty: style.transitionProperty
    }
  })
  expect(underline.content).not.toBe('none')
  expect(underline.scale).toBe(1)
  expect(underline.transitionProperty).toBe('none')
  await expectVisibleContent(page)
})

test('landing content does not depend on IntersectionObserver', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { value: undefined, configurable: true })
  })
  await page.goto('/')
  await expectVisibleContent(page)
  for (const photo of await page.locator('[data-service-photo]').all()) {
    await expect(photo).toHaveCSS('opacity', '1')
    await expect(photo).toHaveCSS('animation-name', 'none')
    await expect(photo).not.toHaveAttribute('data-service-photo-revealed')
  }
  const hero = page.locator('#inicio')
  await expect(hero.getByRole('button', { name: 'Soy una empresa', exact: true })).toBeEnabled()
  await expect(hero.getByRole('button', { name: 'Ver ofertas destacadas', exact: true })).toBeEnabled()
  await expect(hero.getByRole('button', { name: 'Enviar CV espontáneo', exact: true })).toBeEnabled()
  expect(errors).toEqual([])
})

test('server-rendered sections remain visible with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expectVisibleContent(page)
    for (const photo of await page.locator('[data-service-photo]').all()) {
      await expect(photo).toHaveCSS('opacity', '1')
      await expect(photo).toHaveCSS('animation-name', 'none')
    }
    await expect(page.locator('#inicio').getByRole('heading', { level: 1 })).toHaveText('Encontrá trabajo. Formá tu equipo.')
    const faq = page.getByRole('region', { name: 'Preguntas frecuentes' })
    await expect(faq.locator('details')).toHaveCount(6)
    await expect(faq.getByText(/Nuestra consultora de recursos humanos está en Las Varillas/)).toBeVisible()
    await faq.getByText('¿Qué necesito para postularme a una vacante?', { exact: true }).click()
    await expect(faq.getByText(/adjuntá tu CV en PDF de hasta 4 MB/)).toBeVisible()
  } finally {
    await context.close()
  }
})


test('the FAQ launches the real spontaneous form and restores focus on Escape', async ({ page }) => {
  await page.goto('/')
  const faq = page.getByRole('region', { name: 'Preguntas frecuentes' })
  await faq.getByText('¿Puedo enviar mi CV aunque no haya una oferta para mí?', { exact: true }).click()
  const trigger = faq.getByRole('button', { name: 'Enviar CV espontáneo' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Formulario de postulación', exact: true })
  await expect(dialog.getByRole('heading', { name: /no encontrás una vacante/i })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test('service illustrations appear individually once without animating their copy', async ({ page }) => {
  // On desktop the four cards intentionally share one row and enter the viewport together.
  await page.setViewportSize({ width: 390, height: 540 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const photos = page.locator('[data-service-photo]')
  await expect(photos).toHaveCount(4)
  await expect(page.locator('#inicio img')).not.toHaveAttribute('loading', 'lazy')
  await expect(page.locator('#servicios img')).toHaveCount(0)
  await expect(page.locator('#servicios [data-service-photo] svg[aria-hidden="true"]')).toHaveCount(4)
  const first = photos.first()
  await first.scrollIntoViewIfNeeded()
  await expect(first).toHaveAttribute('data-service-photo-revealed', '')
  await expect(photos.last()).not.toHaveAttribute('data-service-photo-revealed')
  const animation = await first.evaluate(photo => {
    const style = getComputedStyle(photo)
    return { name: style.animationName, duration: parseFloat(style.animationDuration),
      iterations: style.animationIterationCount, startTime: photo.getAnimations()[0]?.startTime,
      minimumOpacity: Math.min(...photo.getAnimations().flatMap(animation =>
        animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes().map(frame => Number(frame.opacity ?? 1)) : [1])) }
  })
  expect(animation.name).toContain('servicePhotoEnter')
  expect(animation.duration).toBeLessThanOrEqual(0.45)
  expect(animation.iterations).toBe('1')
  expect(animation.minimumOpacity).toBeGreaterThanOrEqual(0.8)
  for (const article of await page.locator('#servicios article').all()) {
    await expect(article).toHaveCSS('opacity', '1')
    await expect(article).toHaveCSS('animation-name', 'none')
    await expect(article.getByRole('heading')).toBeVisible()
    await expect(article.getByRole('button')).toBeEnabled()
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await first.scrollIntoViewIfNeeded()
  expect(await first.evaluate(photo => photo.getAnimations()[0]?.startTime)).toBe(animation.startTime)
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded()
    await expect(photo).toHaveAttribute('data-service-photo-revealed', '')
  }
})

test('service photo appearances stop when reduced motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const photo = page.locator('[data-service-photo]').first()
  await photo.scrollIntoViewIfNeeded()
  await expect(photo).toHaveAttribute('data-service-photo-revealed', '')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(photo).toHaveCSS('animation-name', 'none')
  await expect(photo).toHaveCSS('opacity', '1')
  await expect(photo).toHaveCSS('clip-path', 'none')
  await expectVisibleContent(page)
})
