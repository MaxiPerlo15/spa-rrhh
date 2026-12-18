import { getAllowedBffRequestHeaders } from './adminBffBoundary'
import { getBackendUrl, getSpringBackendHeaders } from './springBackend'

export type PublicPolicyAction = 'contact_form' | 'application_form' | 'resume_upload'

export type PublicRequestPolicyConfig = {
  headers: Headers
  action: PublicPolicyAction
  captchaToken?: string
}

export class PublicRequestPolicyError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly retryAfterSeconds?: number
  ) {
    super(message)
    this.name = 'PublicRequestPolicyError'
  }
}

export function getPublicClientIp(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for')
  if (forwardedFor) {
    const [firstIp] = forwardedFor.split(',').map(value => value.trim())
    if (firstIp) return firstIp
  }

  const realIp = headers.get('x-real-ip')
  return realIp?.trim() || 'unknown'
}

export async function requestPublicRequestPolicy({
  headers,
  action,
  captchaToken
}: PublicRequestPolicyConfig): Promise<{ clientIp: string }> {
  const backendUrl = getBackendUrl()
  if (!backendUrl) {
    throw new PublicRequestPolicyError('Spring backend not configured', 503)
  }

  let response: Response
  try {
    response = await fetch(`${backendUrl}/api/v1/public/policy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getSpringBackendHeaders(),
        ...getAllowedBffRequestHeaders({ headers })
      },
      body: JSON.stringify({ action, captchaToken: captchaToken ?? null })
    })
  } catch {
    throw new PublicRequestPolicyError('Spring backend unavailable', 503)
  }

  if (!response.ok) {
    let message = 'Public request rejected'
    const responseBody = await response.text()
    try {
      const body = JSON.parse(responseBody) as { error?: string }
      message = body.error || message
    } catch {
      if (responseBody) message = responseBody
    }

    const retryAfterHeader = response.headers.get('retry-after')
    const retryAfterSeconds = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : undefined
    throw new PublicRequestPolicyError(
      message,
      response.status,
      Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined
    )
  }

  return { clientIp: getPublicClientIp(headers) }
}
