import { describe, expect, it, vi } from 'vitest'

describe('public request policy forwarding', () => {
  it('forwards the policy action, captcha token, and allowlisted request context', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.stubEnv('BACKEND_URL', 'https://spring.example.com/')
    vi.stubEnv('BACKEND_INTERNAL_API_TOKEN', 'shared-secret')

    const { requestPublicRequestPolicy } = await import('@/lib/server/publicRequestPolicy')
    await requestPublicRequestPolicy({
      headers: new Headers({
        'X-Forwarded-For': '203.0.113.10, 10.0.0.1',
        'User-Agent': 'policy-test-agent',
        'X-Private-Header': 'must-not-forward'
      }),
      action: 'resume_upload',
      captchaToken: 'captcha-ok'
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'https://spring.example.com/api/v1/public/policy',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Backend-Api-Key': 'shared-secret',
          'X-Forwarded-For': '203.0.113.10',
          'User-Agent': 'policy-test-agent'
        },
        body: JSON.stringify({ action: 'resume_upload', captchaToken: 'captcha-ok' })
      })
    )
  })

  it('raises a typed rejection with Spring status and retry metadata', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ error: 'Demasiadas solicitudes' }),
      { status: 429, headers: { 'Retry-After': '42' } }
    )))
    vi.stubEnv('BACKEND_URL', 'https://spring.example.com')

    const { PublicRequestPolicyError, requestPublicRequestPolicy } = await import('@/lib/server/publicRequestPolicy')

    await expect(requestPublicRequestPolicy({
      headers: new Headers(),
      action: 'application_form',
      captchaToken: 'captcha-ok'
    })).rejects.toMatchObject({
      constructor: PublicRequestPolicyError,
      status: 429,
      retryAfterSeconds: 42,
      message: 'Demasiadas solicitudes'
    })
  })
})
