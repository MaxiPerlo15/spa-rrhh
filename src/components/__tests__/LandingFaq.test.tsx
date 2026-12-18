// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import HomePage from '@/app/page'
import { CspNonceProvider } from '@/contexts/CspNonceContext'
import { getVacancies } from '@/lib/api/vacancies'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
vi.mock('@/lib/api/vacancies', () => ({ getVacancies: vi.fn(async () => []) }))
vi.mock('@/components/ContactForm', () => ({ default: () => <form aria-label="Formulario de contacto" /> }))
vi.mock('@/components/OnDemandPostularForm', () => ({
  default: ({ mode, vacancyId, onClose }: { mode: string; vacancyId?: string; onClose: () => void }) => (
    <div role="dialog" aria-label={mode} data-vacancy={vacancyId}><button onClick={onClose}>Cerrar</button></div>
  ),
}))

beforeEach(() => vi.mocked(getVacancies).mockClear())
afterEach(cleanup)

const landing = () => <CspNonceProvider value="test-csp-nonce"><HomePage /></CspNonceProvider>
const questions = [
  '¿Dónde está Meinardi & Perlo RRHH?',
  '¿Cómo encuentro trabajo en Las Varillas y la zona?',
  '¿Qué necesito para postularme a una vacante?',
  '¿Puedo enviar mi CV aunque no haya una oferta para mí?',
  '¿Cómo inicio una búsqueda de personal para mi empresa?',
  '¿Qué servicios de recursos humanos ofrecen a las empresas?',
]

it('renders all six native FAQ disclosures and matching nonce-bearing FAQPage in the initial HTML', () => {
  const html = new DOMParser().parseFromString(renderToString(landing()), 'text/html')
  const faq = html.querySelector('#preguntas-frecuentes')!
  expect(faq).not.toBeNull()
  expect(getVacancies).not.toHaveBeenCalled()
  expect(faq.nextElementSibling?.id).toBe('contacto')
  expect(faq.querySelector('details')?.open).toBe(true)
  const entries = Array.from(faq.querySelectorAll('details'), (disclosure) => ({
    '@type': 'Question',
    name: disclosure.querySelector('summary')?.textContent,
    acceptedAnswer: { '@type': 'Answer', text: disclosure.querySelector('p')?.textContent },
  }))
  expect(entries.map(entry => entry.name)).toEqual(questions)
  expect(entries.every(entry => entry.acceptedAnswer.text)).toBe(true)
  expect(entries[2].acceptedAnswer.text).toContain('PDF de hasta 4 MB')
  expect(entries[3].acceptedAnswer.text).toContain('revisalos antes de confirmar')
  const scripts = Array.from(html.querySelectorAll('script[type="application/ld+json"]'))
    .filter(script => JSON.parse(script.textContent ?? '')['@type'] === 'FAQPage')
  expect(scripts).toHaveLength(1)
  expect(scripts[0].getAttribute('nonce')).toBe('test-csp-nonce')
  expect(JSON.parse(scripts[0].textContent ?? '')).toMatchObject({
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'es-AR', mainEntity: entries,
  })
  expect(html.querySelector('nav a[href="/#preguntas-frecuentes"]')).not.toBeNull()
  expect(html.querySelector('footer a[href="/#preguntas-frecuentes"]')).not.toBeNull()
})

it('opens the existing spontaneous application from the FAQ without a vacancy target', async () => {
  render(landing())
  await screen.findByText(/No hay ofertas laborales disponibles/)
  const faq = screen.getByRole('region', { name: 'Preguntas frecuentes' })
  const spontaneous = within(faq).getByText(questions[3]).closest('details')!
  expect(spontaneous.open).toBe(false)
  fireEvent.click(spontaneous.querySelector('summary')!)
  expect(spontaneous.open).toBe(true)
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(within(spontaneous).getByRole('button', { name: 'Enviar CV espontáneo' }))
  const dialog = screen.getByRole('dialog', { name: 'spontaneous' })
  expect(dialog.hasAttribute('data-vacancy')).toBe(false)
  fireEvent.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('preserves the first three offers in API order and the selected vacancy application', async () => {
  vi.mocked(getVacancies).mockResolvedValueOnce(['c', 'a', 'd', 'b'].map(id => ({
    id, title: `Vacante ${id}`, location: 'Las Varillas', workday: 'FULL_TIME', modality: 'ON_SITE', status: 'active',
    createdAt: '2026-01-01T12:00:00Z',
  })))
  render(landing())
  const featured = screen.getByRole('region', { name: 'Ofertas destacadas' })
  const cards = await within(featured).findAllByRole('article')
  expect(cards.map(card => within(card).getByRole('heading', { level: 3 }).textContent)).toEqual(['Vacante c', 'Vacante a', 'Vacante d'])
  expect(within(featured).getByRole('link', { name: 'Ver todas las ofertas disponibles' }).getAttribute('href')).toBe('/ofertas-laborales')
  expect(within(featured).getByRole('button', { name: 'Enviar CV' })).toBeTruthy()
  fireEvent.click(within(cards[1]).getByRole('button', { name: 'Postularme' }))
  expect(screen.getByRole('dialog', { name: 'vacancy' }).getAttribute('data-vacancy')).toBe('a')
})
