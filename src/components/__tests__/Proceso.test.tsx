// @vitest-environment jsdom

import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Proceso from '@/components/Proceso'
import { scrollToHashWithOffset } from '@/lib/hashScroll'

vi.mock('@/lib/hashScroll', () => ({ scrollToHashWithOffset: vi.fn() }))

const scrollMock = vi.mocked(scrollToHashWithOffset)

beforeEach(() => scrollMock.mockClear())

describe('Proceso', () => {
  it('presenta tres pasos ordenados y accesibles con ofertas alineadas a servicios', () => {
    render(<Proceso />)

    const section = screen.getByRole('region', { name: 'Cómo trabajamos' })
    const steps = within(section).getAllByRole('listitem')
    expect(section.id).toBe('proceso')
    expect(steps).toHaveLength(3)
    expect(within(steps[0]).getByRole('heading', { name: 'Conversamos sobre tu necesidad' })).toBeTruthy()
    expect(within(steps[1]).getByRole('heading', { name: 'Definimos el enfoque de trabajo' })).toBeTruthy()
    expect(within(steps[1]).getByText(/entrevistas, comunicación organizacional, evaluación de desempeño o cultura organizacional/i)).toBeTruthy()
    expect(within(steps[2]).getByRole('heading', { name: 'Trabajamos sobre la propuesta acordada' })).toBeTruthy()
  })

  it('ofrece una acción real de contacto sin modificar la URL', () => {
    const initialUrl = window.location.href
    render(<Proceso />)

    fireEvent.click(screen.getByRole('button', { name: 'Hablemos de tu necesidad' }))
    expect(scrollMock).toHaveBeenCalledWith('#contacto', 'smooth')
    expect(window.location.href).toBe(initialUrl)
  })
})
