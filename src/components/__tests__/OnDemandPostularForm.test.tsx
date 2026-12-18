// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
type Module = { default: typeof Form }
const props = { vacancyId: 'v-1', vacancyTitle: 'Developer', mode: 'vacancy' as const, onClose: vi.fn() }
const deferred = <T,>() => {
  let resolve!: (value: T) => void
  let reject!: (reason: Error) => void
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}
const importLoader = async () => (await import('../OnDemandPostularForm')).default
const Form = ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>Loaded form</button>

beforeEach(() => {
  vi.resetModules()
  vi.doUnmock('@/components/PostularForm')
  props.onClose.mockReset()
  document.body.style.overflow = 'clip'
})
afterEach(() => { vi.doUnmock('@/components/PostularForm'); document.body.style.overflow = '' })

describe('OnDemandPostularForm', () => {
  it('starts the mocked import only after mount and ignores a cancelled late success', async () => {
    const request = deferred<Module>()
    const factory = vi.fn(() => request.promise)
    vi.doMock('@/components/PostularForm', factory)
    const OnDemandPostularForm = await importLoader()
    expect(factory).not.toHaveBeenCalled()
    const view = render(<OnDemandPostularForm {...props} />)

    await waitFor(() => expect(factory).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(props.onClose).toHaveBeenCalledTimes(1)
    view.unmount()
    request.resolve({ default: Form })
    await Promise.resolve()
    expect(screen.queryByText('Loaded form')).not.toBeInTheDocument()
  })

  it('shares one pending import across openers and cancels on unmount without reopening', async () => {
    const request = deferred<Module>()
    const factory = vi.fn(() => request.promise)
    vi.doMock('@/components/PostularForm', factory)
    const OnDemandPostularForm = await importLoader()
    const first = render(<OnDemandPostularForm {...props} />)
    const second = render(<OnDemandPostularForm {...props} />)
    await waitFor(() => expect(factory).toHaveBeenCalledTimes(1))
    first.unmount()
    second.unmount()
    request.resolve({ default: Form })
    await Promise.resolve()
    expect(screen.queryByText('Loaded form')).not.toBeInTheDocument()
  })

  it('keeps ready-form Escape ownership and reuses the successfully loaded module on reopen', async () => {
    const request = deferred<Module>()
    const factory = vi.fn(() => request.promise)
    vi.doMock('@/components/PostularForm', factory)
    const OnDemandPostularForm = await importLoader()
    const escaped = vi.fn()
    window.addEventListener('keydown', escaped)
    const first = render(<OnDemandPostularForm {...props} />)
    await waitFor(() => expect(factory).toHaveBeenCalledTimes(1))
    request.resolve({ default: Form })
    expect(await screen.findByText('Loaded form')).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(props.onClose).not.toHaveBeenCalled()
    expect(escaped).toHaveBeenCalled()
    first.unmount()
    window.removeEventListener('keydown', escaped)

    const reopened = render(<OnDemandPostularForm {...props} />)
    expect(await screen.findByText('Loaded form')).toBeInTheDocument()
    expect(factory).toHaveBeenCalledTimes(1)
    reopened.unmount()
  })

  it('reports import failures, keeps retry cancellable, and restores previous body overflow', async () => {
    const failed = deferred<Module>()
    const factory = vi.fn(() => failed.promise)
    vi.doMock('@/components/PostularForm', factory)
    const OnDemandPostularForm = await importLoader()
    const view = render(<OnDemandPostularForm {...props} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    await waitFor(() => expect(factory).toHaveBeenCalledTimes(1))
    failed.reject(new Error('Network unavailable'))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toMatch(/no pudimos cargar el formulario/i)
    fireEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(screen.getByRole('button', { name: /cancelar/i })).toHaveFocus()
    expect(props.onClose).not.toHaveBeenCalled()
    expect((await screen.findByRole('alert')).textContent).toMatch(/no pudimos cargar el formulario/i)
    view.unmount()
    expect(document.body.style.overflow).toBe('clip')
  })
})
