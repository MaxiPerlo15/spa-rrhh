'use client'

import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { scrollToHashWithOffset } from '@/lib/hashScroll'
import { markInternalHashNavigationIntent } from '@/lib/hashNavigationIntent'
import LandingBrand from './LandingBrand'
import styles from './Landing.module.css'
import motion from './LandingMotion.module.css'

const navLinks = [
  { href: '/#inicio', label: 'Inicio' },
  { href: '/#nosotros', label: 'Equipo' },
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#proceso', label: 'Proceso' },
  { href: '/#empresas', label: 'Empresas' },
  { href: '/#preguntas-frecuentes', label: 'Preguntas frecuentes' },
  { href: '/#contacto', label: 'Contacto' },
]

export default function NavBar() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  const handleScrollToSection = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Section navigation needs the same-tab intent consumed by the landing page.
    event.preventDefault()
    const normalizedHash = href.slice(1)

    if (pathname !== '/') {
      markInternalHashNavigationIntent()
      window.location.assign(href)
      setMobileMenuOpen(false)
      return
    }

    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    window.history.replaceState(null, '', href)
    scrollToHashWithOffset(normalizedHash, 'smooth')
    setMobileMenuOpen(false)
  }

  const renderLinks = () => navLinks.map(link => (
    <a key={link.href} href={link.href} onClick={event => handleScrollToSection(event, link.href)} className={motion.navLink}>
      {link.label}
    </a>
  ))

  return (
    <nav aria-label="Navegación principal" className={styles.nav} onKeyDown={event => {
      if (event.key !== 'Escape' || !mobileMenuOpen) return
      setMobileMenuOpen(false)
      menuButton.current?.focus()
    }}>
      <div className={`${styles.wrap} ${styles.navBar}`}>
        <LandingBrand />
        <div className={styles.desktopNav}>{renderLinks()}</div>
        <a href="/ofertas-laborales" onClick={() => setMobileMenuOpen(false)} className={`btn-motion ${motion.action} ${styles.button} ${styles.jobsButton}`}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Zm4 0V5q0-2 2-2h4q2 0 2 2v2M2 11q10 5 20 0M12 12v3" /></svg>
          Todas las ofertas
        </a>
        <button ref={menuButton} type="button" className={styles.menuToggle} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={mobileMenuOpen} aria-controls={mobileMenuOpen ? 'mobile-navigation' : undefined}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={mobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>
      {mobileMenuOpen && <div id="mobile-navigation" className={`${styles.mobileNav} ${motion.mobileMenu}`}>{renderLinks()}</div>}
    </nav>
  )
}
