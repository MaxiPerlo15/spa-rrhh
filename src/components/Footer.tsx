'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { scrollToHashWithOffset } from '@/lib/hashScroll'
import { markInternalHashNavigationIntent } from '@/lib/hashNavigationIntent'
import LandingBrand from './LandingBrand'
import LandingContactLinks from './LandingContactLinks'
import styles from './Landing.module.css'

const sections = [
  ['inicio', 'Inicio'], ['nosotros', 'Equipo'], ['servicios', 'Servicios'],
  ['proceso', 'Proceso'], ['empresas', 'Empresas'], ['preguntas-frecuentes', 'Preguntas frecuentes'], ['contacto', 'Contacto'],
]

export default function Footer() {
  const pathname = usePathname()

  const handleSectionNavigation = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    // Preserve the section jump in the same tab so the landing can consume its intent.
    event.preventDefault()
    const normalizedHash = `#${sectionId}`

    if (pathname !== '/') {
      markInternalHashNavigationIntent()
      window.location.assign(`/${normalizedHash}`)
      return
    }

    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    window.history.replaceState(null, '', `/${normalizedHash}`)
    window.setTimeout(() => scrollToHashWithOffset(normalizedHash, 'smooth'), 0)
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footerBar}>
          <LandingBrand />
          <a href="/ofertas-laborales">Todas las ofertas</a>
          <Link href="/#preguntas-frecuentes" onClick={event => handleSectionNavigation(event, 'preguntas-frecuentes')}>Preguntas frecuentes</Link>
          <a href="/privacy">Privacidad</a>
          <a href="/admin">Acceso al panel</a>
        </div>
        <div className={styles.footerSecondary}>
          <div className={styles.footerSections}>
            {sections.filter(([id]) => id !== 'preguntas-frecuentes').map(([id, label]) => (
              <Link key={id} href={`/#${id}`} onClick={event => handleSectionNavigation(event, id)} aria-label={id === 'inicio' ? 'Ir a la sección Inicio' : undefined}>{label}</Link>
            ))}
          </div>
          <LandingContactLinks compact />
        </div>
        <p className={styles.copyright}>© {new Date().getFullYear()} Meinardi &amp; Perlo · Las Varillas, Córdoba – Argentina · Todos los derechos reservados.</p>
      </div>
    </footer>
  )
}
