'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { useToast } from '@/contexts/ToastContext'
import AdminBrand from '@/components/admin/AdminBrand'

const SUCCESS_MESSAGE =
  'Si existe una cuenta con ese email, enviamos un enlace para restablecer la contraseña.'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { showSuccess, showError } = useToast()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const payload = await response.json()
      if (!response.ok) {
        setError(payload.error || 'No se pudo procesar la solicitud')
        showError(payload.error || 'No se pudo procesar la solicitud')
        return
      }

      const successMessage = payload.message || SUCCESS_MESSAGE
      setMessage(successMessage)
      showSuccess(successMessage)
    } catch {
      setError('No se pudo procesar la solicitud')
      showError('No se pudo procesar la solicitud')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="admin-auth">
      <div className="admin-auth-frame">
        <AdminBrand />
        <div className="admin-auth-card">
          <div className="admin-auth-intro">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Recuperar contraseña</h1>
            <p className="text-gray-600">
              Ingresa tu email de administrador para recibir un enlace de recuperación.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-gray-900"
                placeholder="admin@sparrhh.com"
              />
            </div>

            {error && (
              <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {message && (
              <div role="status" className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
            </button>
          </form>

        </div>
        <Link href="/admin/signin" className="admin-auth-return admin-link">
          ← Volver a iniciar sesión
        </Link>
      </div>
    </main>
  )
}
