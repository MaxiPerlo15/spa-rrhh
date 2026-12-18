// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Servicios from '@/components/Servicios'
import { services } from '@/data/services'
import { scrollToHashWithOffset } from '@/lib/hashScroll'

vi.mock('@/lib/hashScroll', () => ({ scrollToHashWithOffset: vi.fn() }))

let observerInstances: Array<{ callback: IntersectionObserverCallback; observe: ReturnType<typeof vi.fn>; unobserve: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }>

beforeEach(() => {
  observerInstances = []
  vi.stubGlobal('IntersectionObserver', class {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
    constructor(callback: IntersectionObserverCallback) {
      observerInstances.push({ callback, observe: this.observe, unobserve: this.unobserve, disconnect: this.disconnect })
    }
  })
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('Servicios', () => {
  it('muestra los cuatro servicios con su descripción completa e ilustraciones SVG decorativas distintas', () => {
    render(<Servicios />)
    expect(document.getElementById('servicios')).toBeTruthy()
    expect(screen.getAllByRole('article')).toHaveLength(services.length)
    const illustrations = services.map(service => {
      const heading = screen.getByRole('heading', { name: service.title, level: 3 })
      expect(screen.getByText(service.description)).toBeTruthy()
      const svg = heading.closest('article')?.querySelector('svg[aria-hidden="true"]')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 108 85')
      return svg?.innerHTML
    })
    expect(new Set(illustrations).size).toBe(4)
  })

  it('reveals only each photo wrapper that intersects, unobserves it once, and disconnects on cleanup', () => {
    const { container, unmount } = render(<Servicios />)
    const observer = observerInstances[0]
    const photos = Array.from(container.querySelectorAll('[data-service-photo]'))
    expect(observer.observe).toHaveBeenCalledTimes(4)
    expect(photos).toHaveLength(4)
    const first = photos[0]
    observer.callback([{ isIntersecting: true, target: first } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)
    expect(first.hasAttribute('data-service-photo-revealed')).toBe(true)
    expect(photos.slice(1).some((photo) => photo.hasAttribute('data-service-photo-revealed'))).toBe(false)
    expect(observer.unobserve).toHaveBeenCalledTimes(1)
    observer.callback([{ isIntersecting: true, target: first } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)
    expect(observer.unobserve).toHaveBeenCalledTimes(1)
    unmount()
    expect(observer.disconnect).toHaveBeenCalledTimes(1)
    expect(photos.every((photo) => !photo.hasAttribute('data-service-photo-revealed'))).toBe(true)
  })

  it('keeps photos static when IntersectionObserver is unavailable or reduced motion is preferred', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { container, unmount } = render(<Servicios />)
    expect(observerInstances).toHaveLength(0)
    expect(container.querySelectorAll('[data-service-photo-revealed]')).toHaveLength(0)
    unmount()
    vi.unstubAllGlobals()
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    vi.stubGlobal('IntersectionObserver', class { observe = vi.fn(); unobserve = vi.fn(); disconnect = vi.fn() })
    render(<Servicios />)
    expect(observerInstances).toHaveLength(0)
  })

  it('ofrece una consulta específica que desplaza al contacto sin alterar la URL', () => {
    const url = window.location.href
    render(<Servicios />)
    for (const service of services) {
      fireEvent.click(screen.getByRole('button', { name: `Consultar por ${service.title}` }))
      expect(scrollToHashWithOffset).toHaveBeenLastCalledWith('#contacto', 'smooth')
    }
    fireEvent.click(screen.getByRole('button', { name: 'Consultar por un servicio' }))
    expect(scrollToHashWithOffset).toHaveBeenCalledTimes(services.length + 1)
    expect(scrollToHashWithOffset).toHaveBeenLastCalledWith('#contacto', 'smooth')
    expect(window.location.href).toBe(url)
  })
})
