// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { JobBoardVacancy } from '@/application/public/jobBoardCollections'

vi.mock('@/components/NavBar', () => ({ default: () => <nav /> }))
vi.mock('@/components/Footer', () => ({ default: () => <footer /> }))
vi.mock('@/components/Hero', () => ({ default: () => <div /> }))
vi.mock('@/components/Servicios', () => ({ default: () => <div /> }))
vi.mock('@/components/Proceso', () => ({ default: () => <div /> }))
vi.mock('@/components/Equipo', () => ({ default: () => <div /> }))
vi.mock('@/components/ContactForm', () => ({ default: () => <div /> }))
vi.mock('@/components/OnDemandPostularForm', () => ({ default: () => <div /> }))
vi.mock('next/script', () => ({ default: () => null }))
vi.mock('@/contexts/CspNonceContext', () => ({ useCspNonce: () => null }))
vi.mock('@/lib/api/vacancies', () => ({ getVacancies: vi.fn() }))

const fixture: JobBoardVacancy = {
  id: 'parity-1', title: 'Parity vacancy', description: 'Description', location: 'Córdoba',
  workday: 'FULL_TIME', modality: 'HYBRID', salary: 'A convenir', requirements: 'SQL',
  benefits: 'Flexibilidad', createdAt: '2026-03-01T10:00:00.000Z',
}

function cardSnapshot(card: HTMLElement) {
  return [card, ...card.querySelectorAll('*')].map((element) => ({
    tag: element.tagName,
    classes: element.getAttribute('class') ?? ''
  }))
}

describe('public vacancy card parity', () => {
  it('renders the same real VacancyCard as Home, including canonical styles and interactions', async () => {
    const { getVacancies } = await import('@/lib/api/vacancies')
    vi.mocked(getVacancies).mockResolvedValue([{ ...fixture, status: 'active' }])
    const { default: Home } = await import('@/app/home-client')
    const home = render(<Home />)
    const homeCard = await waitFor(() => {
      const result = document.querySelector('#vacantes .card-lift')
      if (!result) throw new Error('Home vacancy did not render')
      return result as HTMLElement
    })
    const homeSnapshot = cardSnapshot(homeCard)
    fireEvent.click(screen.getByRole('button', { name: 'Ver más detalles' }))
    const expandedHomeSnapshot = cardSnapshot(homeCard)

    home.unmount()
    const { default: PublicVacanciesClient } = await import('@/app/ofertas-laborales/PublicVacanciesClient')
    const publicPage = render(<PublicVacanciesClient initialVacancies={[fixture]} initialLocations={['Córdoba']} />)
    const publicCard = screen.getByRole('heading', { name: fixture.title }).closest('.card-lift') as HTMLElement
    expect(cardSnapshot(publicCard)).toEqual(homeSnapshot)
    expect(publicCard.className).toContain('shadow-md')
    expect(publicCard.className).toContain('border-blue-400')
    expect(publicCard.className).toContain('hover:translate-y-[-4px]')
    expect(publicCard.querySelector('h3')?.className).toContain('group-hover:text-primary-500')
    expect(publicCard.querySelector('.shine-effect')?.className).toContain('group-hover:scale-105')
    expect(publicCard.querySelector('.shine-effect')?.className).toContain('px-10 py-3.5')
    fireEvent.click(screen.getByRole('button', { name: 'Ver más detalles' }))
    expect(publicCard.querySelector('.animate-fade-in')).toBeTruthy()
    expect(cardSnapshot(publicCard)).toEqual(expandedHomeSnapshot)
    fireEvent.click(screen.getByRole('button', { name: 'Ver menos detalles' }))
    expect(publicCard.querySelector('.animate-fade-in')).toBeNull()
    expect(cardSnapshot(publicCard)).toEqual(homeSnapshot)
    publicPage.unmount()
  })
})
