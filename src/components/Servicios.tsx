'use client'

import { useEffect, useRef } from 'react'
import ServiceCard from './ServiceCard'
import { services } from '@/data/services'
import { scrollToHashWithOffset } from '@/lib/hashScroll'
import LandingServiceIllustration from './LandingServiceIllustration'
import motion from './LandingMotion.module.css'
import styles from './Landing.module.css'

export default function Servicios() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined') return
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const photos = section.querySelectorAll<HTMLElement>('[data-service-photo]')
    let active = true
    const observer = new IntersectionObserver((entries) => {
      if (!active) return
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const photo = entry.target as HTMLElement
        if (photo.hasAttribute('data-service-photo-revealed')) continue
        photo.setAttribute('data-service-photo-revealed', '')
        observer.unobserve(photo)
      }
    }, { threshold: 0.15 })

    photos.forEach((photo) => observer.observe(photo))
    return () => {
      active = false
      observer.disconnect()
      photos.forEach((photo) => photo.removeAttribute('data-service-photo-revealed'))
    }
  }, [])

  const goToContact = () => scrollToHashWithOffset('#contacto', 'smooth')

  return (
    <section ref={sectionRef} id="servicios" aria-labelledby="servicios-heading" className={`${styles.section} ${styles.soft}`}>
      <div className={`${styles.wrap} ${styles.services}`}>
        <div className={styles.servicesTitle}>
          <p className={styles.eyebrow}>Servicios</p>
          <h2 id="servicios-heading">Recursos humanos para tu empresa</h2>
        </div>
        <button type="button" className={`btn-motion ${motion.action} ${styles.button} ${styles.servicesCta}`} onClick={goToContact}>
          Consultar por un servicio
        </button>
        <div className={styles.servicesGrid}>
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              imageUrl={service.imageUrl}
              illustration={<LandingServiceIllustration serviceId={service.id} />}
              isVisible
              delayMs={index * 80}
              onContact={goToContact}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
