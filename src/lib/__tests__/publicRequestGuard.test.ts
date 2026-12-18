import { beforeEach, describe, expect, it, vi } from 'vitest'

const { requestPublicRequestPolicyMock, PublicRequestPolicyError } = vi.hoisted(() => {
  class MockPublicRequestPolicyError extends Error {
    constructor(
      message: string,
      readonly status: number,
      readonly retryAfterSeconds?: number
    ) {
      super(message)
    }
  }

  return {
    requestPublicRequestPolicyMock: vi.fn(),
    PublicRequestPolicyError: MockPublicRequestPolicyError
  }
})

vi.mock('@/lib/server/publicRequestPolicy', () => ({
  requestPublicRequestPolicy: requestPublicRequestPolicyMock,
  PublicRequestPolicyError
}))

describe('publicRequestGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    requestPublicRequestPolicyMock.mockResolvedValue({ clientIp: '127.0.0.1' })
  })

  it('returns the client context when Spring allows the request', async () => {
    const { guardPublicRequest } = await import('@/lib/publicRequestGuard')
    const result = await guardPublicRequest({
      headers: new Headers(),
      action: 'application_form',
      captchaToken: 'captcha-ok'
    })

    expect(result).toEqual({ clientIp: '127.0.0.1' })
    expect(requestPublicRequestPolicyMock).toHaveBeenCalledWith({
      headers: expect.any(Headers),
      action: 'application_form',
      captchaToken: 'captcha-ok'
    })
  })

  it('preserves Spring rate-limit status and retry metadata', async () => {
    requestPublicRequestPolicyMock.mockRejectedValueOnce(
      new PublicRequestPolicyError('Demasiadas solicitudes', 429, 30)
    )
    const { guardPublicRequest, PublicRequestGuardError } = await import('@/lib/publicRequestGuard')

    await expect(
      guardPublicRequest({ headers: new Headers(), action: 'contact_form' })
    ).rejects.toMatchObject({
      constructor: PublicRequestGuardError,
      status: 429,
      retryAfterSeconds: 30,
      message: 'Demasiadas solicitudes'
    })
  })

  it('preserves Spring captcha rejection status', async () => {
    requestPublicRequestPolicyMock.mockRejectedValueOnce(
      new PublicRequestPolicyError('No se pudo verificar el captcha', 400)
    )
    const { guardPublicRequest, PublicRequestGuardError } = await import('@/lib/publicRequestGuard')

    await expect(
      guardPublicRequest({ headers: new Headers(), action: 'application_form', captchaToken: 'bad-token' })
    ).rejects.toMatchObject({
      constructor: PublicRequestGuardError,
      status: 400,
      message: 'No se pudo verificar el captcha'
    })
  })

  it('rethrows transport failures without changing their type', async () => {
    const transportError = new Error('Spring backend unavailable')
    requestPublicRequestPolicyMock.mockRejectedValueOnce(transportError)
    const { guardPublicRequest } = await import('@/lib/publicRequestGuard')

    await expect(
      guardPublicRequest({ headers: new Headers(), action: 'contact_form' })
    ).rejects.toBe(transportError)
  })

  it('identifies only guard errors', async () => {
    const { isPublicRequestGuardError, PublicRequestGuardError } = await import('@/lib/publicRequestGuard')

    expect(isPublicRequestGuardError(new PublicRequestGuardError('test', 429))).toBe(true)
    expect(isPublicRequestGuardError(new Error('test'))).toBe(false)
    expect(isPublicRequestGuardError(null)).toBe(false)
  })

  it('wraps a guard error for UploadThing', async () => {
    const { toUploadThingGuardError, PublicRequestGuardError } = await import('@/lib/publicRequestGuard')

    const uploadError = toUploadThingGuardError(new PublicRequestGuardError('captcha failed', 400))

    expect(uploadError.message).toBe('captcha failed')
  })
})
