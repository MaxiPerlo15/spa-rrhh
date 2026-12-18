// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ServiceCard from '@/components/ServiceCard'

vi.mock('next/image', () => ({
  default: ({ alt, src, className, loading, fetchPriority }: { alt: string; src: string; className?: string; loading?: string; fetchPriority?: string }) => (
    <span role="img" aria-label={alt} data-src={src} data-loading={loading} data-fetch-priority={fetchPriority} className={className} />
  ),
}))

const description = 'A complete description that remains readable without being clamped or truncated.'

describe('ServiceCard', () => {
  it('renders the complete copy and a lazy-loaded accessible image in its reserved media area', () => {
    const { container } = render(
      <ServiceCard title="Servicio" description={description} imageUrl="/servicio.webp" isVisible={false} delayMs={0} />,
    )
    expect(screen.getByText(description)).toBeTruthy()
    const image = screen.getByRole('img', { name: 'Servicio' })
    expect(image.getAttribute('data-src')).toBe('/servicio.webp')
    expect(image.getAttribute('data-loading')).toBe('lazy')
    expect(image.getAttribute('data-fetch-priority')).toBeNull()
    expect(container.querySelector('.relative.aspect-\\[3\\/2\\]')).toBeTruthy()
    expect(screen.getByRole('article').className).not.toContain('is-visible')
  })
})
