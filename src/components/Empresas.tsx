import Image from 'next/image'
import styles from './Landing.module.css'

export default function Empresas() {
  return (
    <section id="empresas" aria-labelledby="empresas-heading" className={`${styles.wrap} ${styles.partners}`}>
      <div>
        <p className={styles.eyebrow}>Empresas</p>
        <h2 id="empresas-heading">Quienes confían en nosotros</h2>
        <p className="mt-3 text-[var(--landing-muted)]">
          ¿Tu empresa necesita talento de calidad?{' '}
          <a href="#contacto" className="font-bold text-[var(--landing-blue)] underline underline-offset-4">Contáctanos</a>
        </p>
      </div>
      <Image src="/logo-tbeh.webp" alt="TBeH" width={400} height={111} sizes="(max-width: 960px) 160px, 200px" />
    </section>
  )
}
