import { useCspNonce } from '@/contexts/CspNonceContext'
import { RESUME_MAX_FILE_SIZE_MB } from '@/lib/uploadPolicy'
import styles from './Landing.module.css'

type AnswerPart = string | { label: string; href?: string }

const faq: { question: string; answer: AnswerPart[] }[] = [
  {
    question: '¿Dónde está Meinardi & Perlo RRHH?',
    answer: ['Nuestra consultora de recursos humanos está en Las Varillas, provincia de Córdoba. Atendemos consultas de lunes a viernes de 9 a 18 h por ', { label: 'email, WhatsApp y el formulario de contacto', href: '#contacto' }, '.'],
  },
  {
    question: '¿Cómo encuentro trabajo en Las Varillas y la zona?',
    answer: ['Entrá a ', { label: 'Todas las ofertas', href: '/ofertas-laborales' }, ' y elegí Las Varillas en el filtro de ubicación si aparece entre las opciones. También podés buscar por puesto y combinar los filtros de jornada y modalidad.'],
  },
  {
    question: '¿Qué necesito para postularme a una vacante?',
    answer: [`Elegí la oferta y tocá «Postularme». Completá tu nombre, email y teléfono, realizá la verificación si el formulario la solicita y adjuntá tu CV en PDF de hasta ${RESUME_MAX_FILE_SIZE_MB} MB. La carta de presentación es opcional. Aceptá la política de privacidad y enviá tu postulación. No necesitás crear una cuenta.`],
  },
  {
    question: '¿Puedo enviar mi CV aunque no haya una oferta para mí?',
    answer: ['Sí. Elegí ', { label: 'Enviar CV espontáneo' }, ', completá tus datos y revisalos antes de confirmar. Tu perfil queda disponible para futuras búsquedas sin asociarse a un puesto específico.'],
  },
  {
    question: '¿Cómo inicio una búsqueda de personal para mi empresa?',
    answer: [{ label: 'Contanos qué puesto necesitás cubrir', href: '#contacto' }, ', en qué localidad se va a trabajar y qué jornada y modalidad ofrecés. Si ya definiste los requisitos del perfil, incluilos en el mensaje.'],
  },
  {
    question: '¿Qué servicios de recursos humanos ofrecen a las empresas?',
    answer: ['Además de la selección de personal, realizamos entrevistas virtuales y trabajamos en comunicación organizacional, evaluación de desempeño y cultura organizacional. Podés ver ', { label: 'qué incluye cada servicio', href: '#servicios' }, '.'],
  },
]

const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: 'es-AR',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer.map(part => typeof part === 'string' ? part : part.label).join('') },
  })),
}).replace(/</g, '\\u003c')

export default function LandingFaq({ onApply }: { onApply: () => void }) {
  const nonce = useCspNonce()

  return (
    <section id="preguntas-frecuentes" aria-labelledby="faq-heading" className={`${styles.wrap} ${styles.section} ${styles.faq}`}>
      {/* Keep JSON-LD in the initial HTML. Browsers hide the nonce attribute from React's hydration comparison. */}
      <script
        id="faq-schema"
        type="application/ld+json"
        nonce={nonce ?? undefined}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: faqJsonLd }}
      />
      <div>
        <p className={styles.eyebrow}>Las Varillas, Córdoba</p>
        <h2 id="faq-heading">Preguntas frecuentes</h2>
        <p className={styles.intro}>Información para quienes buscan trabajo y para empresas que necesitan incorporar personal.</p>
        <a className={styles.faqContact} href="#contacto">Hacer otra consulta</a>
      </div>
      <div className={styles.questions}>
        {faq.map(({ question, answer }, index) => (
          <details key={question} open={index === 0 || undefined}>
            <summary>
              {question}
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4v16M4 12h16" /></svg>
            </summary>
            <p>{answer.map((part, partIndex) => {
              if (typeof part === 'string') return part
              const { href, label } = part
              return href ? (
                <a key={href} href={href}>{label}</a>
              ) : (
                <button key={partIndex} type="button" onClick={onApply}>{label}</button>
              )
            })}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
