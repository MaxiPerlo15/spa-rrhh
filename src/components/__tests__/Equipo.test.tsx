// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Equipo from '@/components/Equipo'

describe('Equipo', () => {
  it('presenta a las fundadoras con sus datos profesionales y encabezados accesibles', () => {
    render(<Equipo />)

    expect(document.getElementById('nosotros')).toBeTruthy()
    expect(screen.getByRole('heading', { level: 2, name: 'Las fundadoras' })).toBeTruthy()

    const maria = screen.getByRole('heading', { level: 3, name: 'María Soledad Perlo' }).parentElement
    const ayelen = screen.getByRole('heading', { level: 3, name: 'Ayelen Meinardi' }).parentElement
    expect(maria).toBeTruthy()
    expect(ayelen).toBeTruthy()
    expect(within(maria as HTMLElement).getByText('Fundadora · Selección de personal')).toBeTruthy()
    expect(within(maria as HTMLElement).getByText(/Recursos Humanos.*IUA.*reclutamiento y selección de personal/i)).toBeTruthy()
    expect(within(ayelen as HTMLElement).getByText('Fundadora · Desarrollo organizacional')).toBeTruthy()
    expect(screen.getByText('SP').getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByText('AM').getAttribute('aria-hidden')).toBe('true')
    expect(within(ayelen as HTMLElement).getByText(/Recursos Humanos.*UCES.*desarrollo organizacional y gestión del talento/i)).toBeTruthy()
    expect(screen.queryByText(/\b(10|20)\s*\+/)).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
  })
})
