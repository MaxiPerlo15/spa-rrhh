// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import PublicVacanciesClient from '../PublicVacanciesClient'
import type { JobBoardVacancy } from '@/application/public/jobBoardCollections'

vi.mock('@/components/NavBar', () => ({ default: () => <nav aria-label="Navegación principal" /> }))
vi.mock('@/components/Footer', () => ({ default: () => <footer /> }))

const vacancies: JobBoardVacancy[] = [
  { id: '1', title: 'Analista de datos', description: 'Datos y reportes', location: 'Córdoba', workday: 'FULL_TIME' as const, modality: 'HYBRID' as const, salary: 'A convenir', requirements: 'SQL', benefits: 'Flexibilidad', createdAt: '2026-03-01T10:00:00.000Z' },
  { id: '2', title: 'Diseñadora UX', description: 'Diseño de producto', location: 'Rosario', workday: 'PART_TIME' as const, modality: 'REMOTE' as const, createdAt: '2026-03-01T10:00:00.000Z' },
  { id: '3', title: 'Desarrollador web', description: 'Aplicaciones web', location: 'Córdoba', workday: 'FULL_TIME' as const, modality: 'ON_SITE' as const, createdAt: '2026-03-01T10:00:00.000Z' },
  ...Array.from({ length: 3 }, (_, i) => ({ id: `extra-${i}`, title: `Puesto adicional ${i}`, description: 'Más oportunidades', location: 'Córdoba', workday: 'FULL_TIME' as const, modality: 'HYBRID' as const, createdAt: '2026-03-01T10:00:00.000Z' }))
]
const props = { initialVacancies: vacancies, initialLocations: ['Córdoba', 'Rosario'] }

beforeEach(() => { vi.restoreAllMocks() })

function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label} `) }))
  fireEvent.click(screen.getByRole('option', { name: option }))
}

describe('PublicVacanciesClient', () => {
  it('renders the open filter panel with icon-only toggle and three single-select listboxes', () => {
    render(<PublicVacanciesClient {...props} />)
    expect(screen.getByRole('button', { name: 'Ocultar filtros, 0 filtros aplicados' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Jornada Todas las jornadas' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Modalidad Todas las modalidades' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ubicación Todas las ubicaciones' })).toBeTruthy()
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('shows all incoming records immediately and supports combined search and filters with reset', () => {
    render(<PublicVacanciesClient {...props} />)
    expect(screen.getByRole('heading', { name: 'Analista de datos' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Puesto adicional 2' })).toBeTruthy()
    expect(screen.getByLabelText('Buscar vacantes')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Buscar vacantes'), { target: { value: ' CÓRDOBA ' } })
    choose('Jornada', 'Jornada Completa')
    choose('Modalidad', 'Presencial')
    choose('Ubicación', 'Córdoba')
    expect(screen.getByRole('heading', { name: 'Desarrollador web' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Diseñadora UX' })).toBeNull()
    expect(screen.getByRole('status', { name: '1 vacante disponible' }).textContent).toBe('1')
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getByRole('heading', { name: 'Diseñadora UX' })).toBeTruthy()
    expect(screen.getByRole('status', { name: '6 vacantes disponibles' }).textContent).toBe('6')
  })

  it('keeps status, chips and reset usable when collapsed and removes only one facet', () => {
    render(<PublicVacanciesClient {...props} />)
    choose('Jornada', 'Jornada Completa')
    choose('Modalidad', 'Presencial')
    fireEvent.click(screen.getByRole('button', { name: 'Quitar filtro de jornada: Jornada Completa' }))
    expect(screen.getByRole('button', { name: 'Quitar filtro de modalidad: Presencial' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Quitar filtro de jornada/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar filtros, 1 filtro aplicado' }))
    expect(screen.queryByRole('button', { name: /^Modalidad / })).toBeNull()
    expect(screen.getByRole('status', { name: '1 vacante disponible' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getByRole('button', { name: 'Mostrar filtros, 0 filtros aplicados' })).toBeTruthy()
    expect(screen.getByRole('status', { name: '6 vacantes disponibles' })).toBeTruthy()
  })

  it('exposes each result as an article named by its title and keeps details scoped to the result', () => {
    render(<PublicVacanciesClient {...props} />)
    const result = within(screen.getByRole('article', { name: 'Analista de datos' }))
    expect(screen.getAllByRole('article')).toHaveLength(6)
    expect(result.getByRole('heading', { name: 'Analista de datos' })).toBeTruthy()
    expect(result.getByRole('button', { name: 'Postularme' })).toBeTruthy()
    const details = result.getByRole('button', { name: 'Ver más detalles' })
    expect(result.queryByText('SQL')).toBeNull()
    expect(details.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(details)
    expect(details.getAttribute('aria-expanded')).toBe('true')
    expect(result.getByText('SQL')).toBeTruthy()
    expect(result.getByText('Flexibilidad')).toBeTruthy()
    fireEvent.click(details)
    expect(details.getAttribute('aria-expanded')).toBe('false')
    expect(result.queryByText('SQL')).toBeNull()
    expect(result.queryByText('Flexibilidad')).toBeNull()
    expect(screen.getByRole('status', { name: '6 vacantes disponibles' }).textContent).toBe('6')
  })

  it('opens only one selector at a time', () => {
    render(<PublicVacanciesClient {...props} />)
    fireEvent.click(screen.getByRole('button', { name: /^Jornada / }))
    fireEvent.click(screen.getByRole('button', { name: /^Modalidad / }))
    expect(screen.getAllByRole('listbox')).toHaveLength(1)
    expect(screen.getByRole('listbox', { name: 'Modalidad' })).toBeTruthy()
  })

  it('distinguishes an empty source from filters with no matches', () => {
    const { rerender } = render(<PublicVacanciesClient initialVacancies={[]} initialLocations={[]} />)
    expect(screen.getByText('No hay ofertas laborales disponibles en este momento.')).toBeTruthy()
    rerender(<PublicVacanciesClient {...props} />)
    fireEvent.change(screen.getByLabelText('Buscar vacantes'), { target: { value: 'inexistente' } })
    expect(screen.getByText('Intenta ajustar tus filtros de búsqueda.')).toBeTruthy()
    expect(screen.getByRole('status', { name: '0 vacantes disponibles' }).textContent).toBe('0')
  })

  it('does not present a failed initial load as a successful zero-results state and keeps retry', () => {
    render(<PublicVacanciesClient initialVacancies={[]} initialLocations={[]} initialLoadError="Sin conexión" />)
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toContain('Sin conexión')
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe('Listado no disponible')
    expect(screen.queryByText((_content, element) => element?.getAttribute('aria-live') === 'polite' && element.textContent?.includes('disponibles') === true)).toBeNull()
  })
})
