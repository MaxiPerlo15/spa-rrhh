'use client'

import Image from 'next/image'
import motion from '@/components/LandingMotion.module.css'
import styles from './Landing.module.css'

interface ServiceCardProps {
  title: string
  description: string
  imageUrl: string
  isVisible: boolean
  delayMs: number
  onContact?: () => void
  illustration?: React.ReactNode
}

export default function ServiceCard({ title, description, imageUrl, isVisible, delayMs, onContact, illustration }: ServiceCardProps) {
  if (illustration) {
    return (
      <article className={styles.service}>
        <div data-service-photo className={`${styles.serviceMedia} ${motion.servicePhoto}`}>{illustration}</div>
        <h3>{title}</h3>
        <p>{description}</p>
        {onContact && (
          <button type="button" onClick={onContact} className={styles.serviceLink} aria-label={`Consultar por ${title}`}>
            Consultar por este servicio
          </button>
        )}
      </article>
    )
  }

  return (
    <article
      className={`grid items-center gap-8 border-b border-gray-200 py-10 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-2 md:gap-12 ${isVisible ? 'is-visible' : ''}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <div data-service-photo className={`relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-gray-100 ${motion.servicePhoto}`}>
        <Image
          src={imageUrl}
          alt={title}
          fill
          loading="lazy"
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div>
        <h3 className="font-display text-2xl font-semibold leading-tight text-gray-900 sm:text-3xl">
          {title}
        </h3>
        <p className="mt-4 text-base leading-relaxed text-gray-700 sm:text-lg">
          {description}
        </p>
        {onContact && (
          <button
            type="button"
            onClick={onContact}
            className={`btn-motion ${motion.action} mt-6 inline-flex items-center rounded-lg border border-primary-600 px-5 py-3 text-base font-semibold text-primary-700 hover:bg-primary-50`}
            aria-label={`Consultar por ${title}`}
          >
            Consultar por este servicio
          </button>
        )}
      </div>
    </article>
  )
}
