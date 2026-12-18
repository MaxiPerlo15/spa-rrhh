import { UploadThingError } from 'uploadthing/server'
import {
  PublicRequestPolicyError,
  requestPublicRequestPolicy
} from '@/lib/server/publicRequestPolicy'
import type { PublicPolicyAction } from '@/lib/server/publicRequestPolicy'

type PublicRequestGuardConfig = {
  headers: Headers
  captchaToken?: string
  action: PublicPolicyAction
}

export class PublicRequestGuardError extends Error {
  status: number
  retryAfterSeconds?: number

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message)
    this.name = 'PublicRequestGuardError'
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export function isPublicRequestGuardError(error: unknown): error is PublicRequestGuardError {
  return error instanceof PublicRequestGuardError
}

export function toUploadThingGuardError(error: PublicRequestGuardError) {
  return new UploadThingError(error.message)
}

export async function guardPublicRequest(config: PublicRequestGuardConfig) {
  try {
    return await requestPublicRequestPolicy(config)
  } catch (error) {
    if (error instanceof PublicRequestPolicyError) {
      throw new PublicRequestGuardError(
        error.message,
        error.status,
        error.retryAfterSeconds
      )
    }
    throw error
  }
}
