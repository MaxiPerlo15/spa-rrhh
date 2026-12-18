// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { scrollToHashWithOffset } from '@/lib/hashScroll'

describe('scrollToHashWithOffset reduced motion', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('uses auto for smooth requests when reduced motion is preferred', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const element = { getBoundingClientRect: () => ({ top: 200 }) }
    vi.spyOn(document, 'querySelector').mockReturnValue(element as unknown as Element)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    scrollToHashWithOffset('#contacto', 'smooth')

    expect(scrollTo).toHaveBeenCalledWith({ top: 128, behavior: 'auto' })
  })

  it('preserves smooth requests without reduced motion and falls back when matchMedia is absent', () => {
    const element = { getBoundingClientRect: () => ({ top: 200 }) }
    vi.spyOn(document, 'querySelector').mockReturnValue(element as unknown as Element)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    vi.stubGlobal('matchMedia', () => ({ matches: false }))

    scrollToHashWithOffset('#contacto', 'smooth')
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 128, behavior: 'smooth' })

    vi.stubGlobal('matchMedia', undefined)
    scrollToHashWithOffset('#contacto', 'smooth')
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 128, behavior: 'smooth' })
  })

  it('ignores invalid hashes and keeps the existing missing-target retry guard', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    vi.spyOn(document, 'querySelector').mockReturnValue(null)

    scrollToHashWithOffset('contacto', 'smooth')
    scrollToHashWithOffset('#missing', 'smooth')
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
