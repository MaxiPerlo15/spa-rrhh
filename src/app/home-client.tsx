'use client'
import { useState, useEffect } from 'react'
import Script from 'next/script'
import NavBar from '@/components/NavBar'
import Hero from '@/components/Hero'
import Servicios from '@/components/Servicios'
import Proceso from '@/components/Proceso'
import Equipo from '@/components/Equipo'
import Empresas from '@/components/Empresas'
import LandingFaq from '@/components/LandingFaq'
import LandingContactLinks from '@/components/LandingContactLinks'
import VacancyCard from '@/components/VacancyCard'
import OnDemandPostularForm from '@/components/OnDemandPostularForm'
import ContactForm from '@/components/ContactForm'
import Footer from '@/components/Footer'
import motion from '@/components/LandingMotion.module.css'
import styles from '@/components/Landing.module.css'
import { scrollToHashWithOffset } from '@/lib/hashScroll'
import { consumeInternalHashNavigationIntent } from '@/lib/hashNavigationIntent'
import { getVacancies } from '@/lib/api/vacancies'
import { useCspNonce } from '@/contexts/CspNonceContext'

interface Vacancy {
  id: string
  title: string
  description: string
  location: string
  workday: 'FULL_TIME' | 'PART_TIME' | 'PROJECT_BASED' | 'INTERNSHIP'
  modality: 'ON_SITE' | 'REMOTE' | 'HYBRID'
  salary?: string
  requirements?: string
  benefits?: string
  createdAt?: string
}

export default function Home() {
  const nonce = useCspNonce()
  const [selectedApplicationTarget, setSelectedApplicationTarget] = useState<{
    mode: 'vacancy' | 'spontaneous'
    vacancyId?: string | null
    vacancyTitle?: string
  } | null>(null)
  const [vacancies, setVacancies] = useState<Vacancy[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Cargar vacantes desde la API
  useEffect(() => {
    fetchVacancies()
  }, [])

  // Manejar scroll a sección cuando se carga la página con hash
  useEffect(() => {
    const hash = window.location.hash
    const hasInternalNavigationIntent = consumeInternalHashNavigationIntent()

    // MIS-101: en cargas de landing con hash, normalizar a "/" excepto cuando
    // venimos de otra página interna (ej. /ofertas-laborales -> /#contacto).
    if (hash && !hasInternalNavigationIntent) {
      window.history.replaceState(null, '', '/')
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }

    if (hash) {
      requestAnimationFrame(() => {
        scrollToHashWithOffset(hash, 'auto')
      })
    }

    const onHashChange = () => {
      scrollToHashWithOffset(window.location.hash, 'smooth')
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const fetchVacancies = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await getVacancies()
      const normalized = data.map((vacancy) => ({
        id: vacancy.id,
        title: vacancy.title,
        description: vacancy.description ?? '',
        location: vacancy.location,
        workday: vacancy.workday as Vacancy['workday'],
        modality: vacancy.modality as Vacancy['modality'],
        salary: vacancy.salary,
        requirements: vacancy.requirements,
        benefits: vacancy.benefits,
        createdAt: vacancy.createdAt
      }))
      setVacancies(normalized)
    } catch (error) {
      console.error('Error al cargar vacantes:', error)
      setLoadError(error instanceof Error ? error.message : 'Ocurrió un error al cargar vacantes.')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = (id: string, title: string) => {
    setSelectedApplicationTarget({ mode: 'vacancy', vacancyId: id, vacancyTitle: title })
  }

  const handleOpenSpontaneousApplication = () => {
    setSelectedApplicationTarget({ mode: 'spontaneous' })
  }

  const closeModal = () => {
    setSelectedApplicationTarget(null)
  }

  const showAllOffersLink = !loading && !loadError && vacancies.length > 3

  return (
    <div className={styles.shell}>
      {/* Schema.org para SEO */}
      <Script
        id="schema-org"
        type="application/ld+json"
        nonce={nonce ?? undefined}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfessionalService",
            "name": "Meinardi&Perlo RRHH",
            "description": "Consultora de Recursos Humanos en Las Varillas, Córdoba. Selección de personal, búsqueda laboral y desarrollo profesional.",
            "address": {
              "@type": "PostalAddress",
              "addressLocality": "Las Varillas",
              "addressRegion": "Córdoba",
              "addressCountry": "AR"
            },
            "areaServed": {
              "@type": "Place",
              "name": "Argentina"
            },
            "url": "https://www.meinardiperlo.com",
            "priceRange": "$$",
            "hasOfferCatalog": {
              "@type": "OfferCatalog",
              "name": "Servicios de Recursos Humanos",
              "itemListElement": [
                {
                  "@type": "Offer",
                  "itemOffered": {
                    "@type": "Service",
                    "name": "Reclutamiento y Selección de Personal"
                  }
                },
                {
                  "@type": "Offer",
                  "itemOffered": {
                    "@type": "Service",
                    "name": "Búsqueda de Empleos"
                  }
                }
              ]
            }
          })
        }}
      />

      <NavBar />
      <main>
        <Hero onApply={handleOpenSpontaneousApplication} />

        <section id="vacantes" aria-labelledby="featured-heading" className={`${styles.band} ${styles.featured}`}>
          <div className={`${styles.wrap} ${styles.featuredLayout}`}>
            <h2 id="featured-heading">Ofertas destacadas</h2>
            {showAllOffersLink && <a href="/ofertas-laborales" className={styles.allOffers}>Ver todas las ofertas disponibles</a>}
            <div className={styles.vacancyGrid}>
              {loading ? (
                <div className={styles.vacancyState} role="status">
                  <div aria-hidden="true" className="inline-block size-8 rounded-full border-4 border-primary-500 border-t-transparent motion-safe:animate-spin" />
                  <p>Cargando vacantes...</p>
                </div>
              ) : loadError ? (
                <div className={styles.vacancyState}>
                  <p className="font-semibold text-red-700">Ocurrió un error al cargar vacantes.</p>
                  <p className="mt-2 text-sm text-red-700">{loadError}</p>
                  <button type="button" onClick={fetchVacancies} className={`${styles.button} mt-4`}>Reintentar</button>
                </div>
              ) : vacancies.length > 0 ? (
                vacancies.slice(0, 3).map(vacancy => <VacancyCard key={vacancy.id} {...vacancy} onApply={handleApply} />)
              ) : (
                <div className={styles.vacancyState}>
                  <p>No hay ofertas laborales disponibles en este momento.<br />Vuelve pronto para ver nuevas oportunidades.</p>
                </div>
              )}
            </div>
            <div className={styles.spontaneous}>
              <div>
                <h3 id="spontaneous-cv-heading">¿No encontraste una oferta para tu perfil?</h3>
                <p id="spontaneous-cv-description">Dejanos tu CV para que podamos tenerte en cuenta en futuras búsquedas acordes a tu perfil.</p>
              </div>
              <button type="button" aria-describedby="spontaneous-cv-description" onClick={handleOpenSpontaneousApplication}
                className={`btn-motion ${motion.action} ${styles.button} ${styles.white}`}>
                Enviar CV
              </button>
            </div>
          </div>
        </section>

        <Equipo />
        <Servicios />
        <Proceso />
        <Empresas />
        <LandingFaq onApply={handleOpenSpontaneousApplication} />

        <section id="contacto" aria-labelledby="contact-heading" className={`${styles.band} ${styles.section} ${styles.contact}`}>
          <div className={`${styles.wrap} ${styles.contactLayout}`}>
            <div>
              <p className={styles.eyebrow}>Contacto</p>
              <h2 id="contact-heading">Hablemos</h2>
              <p className={styles.contactIntro}>Lunes a viernes de 9 a 18 h<br />Las Varillas, Córdoba</p>
              <LandingContactLinks />
            </div>
            <div className={styles.contactPanel}><ContactForm /></div>
          </div>
        </section>

        {selectedApplicationTarget?.mode === 'vacancy' && selectedApplicationTarget.vacancyId && (
          <OnDemandPostularForm
            vacancyId={selectedApplicationTarget.vacancyId}
            vacancyTitle={selectedApplicationTarget.vacancyTitle}
            mode="vacancy"
            onClose={closeModal}
          />
        )}
        {selectedApplicationTarget?.mode === 'spontaneous' && (
          <OnDemandPostularForm
            vacancyTitle={selectedApplicationTarget.vacancyTitle}
            mode="spontaneous"
            onClose={closeModal}
          />
        )}
      </main>
      <Footer />
    </div>
  )
}
