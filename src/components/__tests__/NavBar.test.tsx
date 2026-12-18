// @vitest-environment jsdom

import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NavBar from '@/components/NavBar'
import { scrollToHashWithOffset } from '@/lib/hashScroll'

vi.mock('next/link', () => ({ default: ({ href, children, ...props }: React.ComponentProps<'a'> & { href: string }) => <a href={href} {...props}>{children}</a> }))
vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
vi.mock('@/lib/hashScroll', () => ({ scrollToHashWithOffset: vi.fn() }))
vi.mock('@/lib/hashNavigationIntent', () => ({ markInternalHashNavigationIntent: vi.fn() }))

beforeEach(() => vi.mocked(scrollToHashWithOffset).mockClear())

describe('NavBar mobile navigation', () => {
  it('opens and closes with accurate expanded state and navigates before closing', () => {
    render(<NavBar />)

    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.hasAttribute('aria-controls')).toBe(false)
    fireEvent.click(toggle)

    const closeToggle = screen.getByRole('button', { name: 'Cerrar menú' })
    expect(closeToggle.getAttribute('aria-expanded')).toBe('true')
    expect(closeToggle.getAttribute('aria-controls')).toBe('mobile-navigation')
    const panel = screen.getByRole('navigation').querySelector('#mobile-navigation')
    expect(panel).toBeTruthy()
    const contactLink = within(panel as HTMLElement).getByRole('link', { name: 'Contacto' })
    fireEvent.click(contactLink)
    expect(scrollToHashWithOffset).toHaveBeenCalledWith('#contacto', 'smooth')
    expect(document.getElementById('mobile-navigation')).toBeNull()
    expect(screen.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded')).toBe('false')
  })

  it('closes from the toggle without leaving links mounted', () => {
    render(<NavBar />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar menú' }))
    expect(document.getElementById('mobile-navigation')).toBeNull()
    expect(screen.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded')).toBe('false')
  })
})
