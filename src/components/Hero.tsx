'use client'

import Image from 'next/image'
import { scrollToHashWithOffset } from '@/lib/hashScroll'
import styles from './Landing.module.css'
import motion from './LandingMotion.module.css'

export default function Hero({ onApply }: { onApply: () => void }) {
  const action = `btn-motion ${motion.action} ${styles.button}`
  return (
    <section id="inicio" className={`${styles.wrap} ${styles.hero}`}>
      <div>
        <p className={styles.eyebrow}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z" /></svg>
          Las Varillas, Córdoba
        </p>
        <h1>Encontrá trabajo.<br />{' '}<span>Formá tu equipo.</span></h1>
        <p className={styles.heroCopy}>En Meinardi &amp; Perlo acompañamos a personas y empresas en la selección de talento y el desarrollo profesional.</p>
        <div className={styles.heroActions}>
          <button type="button" className={action} onClick={() => scrollToHashWithOffset('#vacantes', 'smooth')}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
            Ver ofertas destacadas
          </button>
          <button type="button" className={`${action} ${styles.outline}`} onClick={onApply}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 16v3q0 2 2 2h14q2 0 2-2v-3M12 16V3m-5 5 5-5 5 5" /></svg>
            Enviar CV espontáneo
          </button>
        </div>
        <button type="button" className={`btn-motion ${motion.action} ${styles.employer}`} onClick={() => scrollToHashWithOffset('#contacto', 'smooth')}>
          Soy una empresa <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className={`${styles.heroPhoto} ${motion.heroFrame}`}>
        <Image src="/equipo.jpg" alt="Dos profesionales de la consultora revisando documentación" fill preload sizes="(max-width: 720px) 89vw, (max-width: 1400px) 45vw, 600px" />
      </div>
    </section>
  )
}
