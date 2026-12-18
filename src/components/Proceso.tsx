'use client'

import { scrollToHashWithOffset } from '@/lib/hashScroll'
import motion from '@/components/LandingMotion.module.css'
import styles from './Landing.module.css'

const steps = [
  {
    title: 'Conversamos sobre tu necesidad',
    description: 'Ponemos en común el contexto de tu organización y el objetivo que querés abordar.',
  },
  {
    title: 'Definimos el enfoque de trabajo',
    description: 'Consideramos el servicio más pertinente: entrevistas, comunicación organizacional, evaluación de desempeño o cultura organizacional.',
  },
  {
    title: 'Trabajamos sobre la propuesta acordada',
    description: 'Avanzamos con el alcance y las prioridades que hayamos conversado.',
  },
]

export default function Proceso() {
  return (
    <section id="proceso" aria-labelledby="proceso-heading" className={styles.process}>
      <div className={styles.wrap}>
        <div className="max-w-2xl">
          <p className={styles.eyebrow}>Proceso</p>
          <h2 id="proceso-heading">
            Cómo trabajamos
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-700 sm:text-lg">
            Un punto de partida para conversar sobre lo que tu organización necesita.
          </p>
        </div>

        <ol className="mt-12 grid gap-8 border-t border-gray-300 pt-8 md:mt-16 md:grid-cols-3 md:gap-10">
          {steps.map((step, index) => (
            <li key={step.title} className="min-w-0">
              <span aria-hidden="true" className="text-sm font-semibold text-primary-700">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 max-w-sm text-xl font-semibold leading-snug sm:text-2xl">
                {step.title}
              </h3>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-gray-700">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={() => scrollToHashWithOffset('#contacto', 'smooth')}
          className={`btn-motion ${motion.action} ${styles.button} mt-10`}
        >
          Hablemos de tu necesidad
        </button>
      </div>
    </section>
  )
}
