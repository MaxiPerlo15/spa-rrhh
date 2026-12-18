// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Hero from '@/components/Hero'
import { scrollToHashWithOffset } from '@/lib/hashScroll'

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => <span role="img" aria-label={alt} data-src={src} />,
}))
vi.mock('@/lib/hashScroll', () => ({ scrollToHashWithOffset: vi.fn() }))

const scrollMock = vi.mocked(scrollToHashWithOffset)

beforeEach(() => scrollMock.mockClear())

describe('Hero', () => {
  it('presenta el mensaje editorial, la ubicación y la foto aprobada con texto alternativo', () => {
    render(<Hero onApply={vi.fn()} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Encontrá trabajo. Formá tu equipo.' })).toBeTruthy()
    expect(document.getElementById('inicio')).toBeTruthy()
    expect(screen.getByRole('img', { name: /profesionales de la consultora revisando documentación/i }).getAttribute('data-src')).toBe('/equipo.jpg')
    expect(screen.getByText('Las Varillas, Córdoba')).toBeTruthy()
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })

  it('dirige los dos públicos a sus secciones reales conservando la URL y abre la postulación espontánea', () => {
    const initialUrl = window.location.href
    const onApply = vi.fn()
    render(<Hero onApply={onApply} />)

    fireEvent.click(screen.getByRole('button', { name: 'Soy una empresa' }))
    expect(scrollMock).toHaveBeenLastCalledWith('#contacto', 'smooth')
    fireEvent.click(screen.getByRole('button', { name: 'Ver ofertas destacadas' }))
    expect(scrollMock).toHaveBeenLastCalledWith('#vacantes', 'smooth')
    expect(window.location.href).toBe(initialUrl)
    fireEvent.click(screen.getByRole('button', { name: 'Enviar CV espontáneo' }))
    expect(onApply).toHaveBeenCalledOnce()
  })

})
