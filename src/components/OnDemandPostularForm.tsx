'use client'

import { useEffect, useRef, useState } from 'react'
import type { ComponentType, KeyboardEvent as ReactKeyboardEvent } from 'react'

type PostularFormProps = React.ComponentProps<typeof import('@/components/PostularForm').default>
type LoadedModule = { default: ComponentType<PostularFormProps> }

let cachedComponent: LoadedModule['default'] | null = null
let loadingPromise: Promise<LoadedModule> | null = null

function loadPostularForm(): Promise<LoadedModule> {
  if (cachedComponent) return Promise.resolve({ default: cachedComponent })
  if (!loadingPromise) {
    loadingPromise = import('@/components/PostularForm')
      .then((module) => {
        cachedComponent = module.default
        return module
      })
      .catch((error: unknown) => {
        loadingPromise = null
        throw error
      })
  }
  return loadingPromise
}

export default function OnDemandPostularForm(props: PostularFormProps) {
  const [FormComponent, setFormComponent] = useState<LoadedModule['default'] | null>(() => cachedComponent)
  const [error, setError] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(props.onClose)
  const triggerRef = useRef<HTMLElement | null>(null)
  const activeRequest = useRef(0)
  useEffect(() => { closeRef.current = props.onClose }, [props.onClose])

  useEffect(() => {
    let active = true
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const load = () => {
      const requestId = ++activeRequest.current
      setError(false)
      void loadPostularForm().then(
        ({ default: Component }) => {
          if (active && activeRequest.current === requestId) setFormComponent(() => Component)
        },
        () => {
          if (active && activeRequest.current === requestId) setError(true)
        }
      )
    }
    load()

    return () => {
      active = false
      activeRequest.current += 1
      document.body.style.overflow = previousOverflow
      triggerRef.current?.focus()
    }
  }, [])

  useEffect(() => {
    const firstControl = dialogRef.current?.querySelector<HTMLElement>(
      'input:not([disabled]), textarea:not([disabled]), button:not([disabled]), select:not([disabled]), a[href]'
    )
    ;(firstControl ?? dialogRef.current)?.focus()
  }, [FormComponent, error])

  const close = () => closeRef.current()
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && !FormComponent) {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
    if (!focusable?.length) { event.preventDefault(); dialogRef.current?.focus(); return }
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault(); last.focus()
    } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
      event.preventDefault(); first.focus()
    }
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Formulario de postulación"
      tabIndex={-1}
      className={FormComponent ? 'fixed inset-0 z-50' : 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4'}
      onMouseDown={(event) => { if (!FormComponent && event.target === event.currentTarget) close() }}
      onKeyDown={handleKeyDown}
    >
      {FormComponent ? <FormComponent {...props} /> : (
        <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onMouseDown={(event) => event.stopPropagation()}>
          {error ? <p role="alert">No pudimos cargar el formulario. Revisá tu conexión e intentá de nuevo. Si sigue fallando, recargá la página y volvé a abrir el formulario.</p> : <p role="status">Cargando formulario de postulación…</p>}
          {error && <button type="button" className="min-h-11 rounded-lg bg-primary-600 px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => {
            const requestId = ++activeRequest.current
            setError(false)
            void loadPostularForm().then(
              ({ default: Component }) => {
                if (activeRequest.current === requestId) setFormComponent(() => Component)
              },
              () => {
                if (activeRequest.current === requestId) setError(true)
              }
            )
          }}>Reintentar</button>}
          <button type="button" className="min-h-11 rounded-lg border border-gray-400 px-5 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2" onClick={close}>Cancelar</button>
        </div>
      )}
    </div>
  )
}
