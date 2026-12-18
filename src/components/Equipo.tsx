import styles from './Landing.module.css'

const founders = [
  {
    name: 'María Soledad Perlo',
    initials: 'SP',
    role: 'Fundadora · Selección de personal',
    description: 'Licenciada en Recursos Humanos, graduada de IUA, especializada en reclutamiento y selección de personal.',
  },
  {
    name: 'Ayelen Meinardi',
    initials: 'AM',
    role: 'Fundadora · Desarrollo organizacional',
    description: 'Licenciada en Recursos Humanos, graduada de UCES, especializada en desarrollo organizacional y gestión del talento.',
  },
]

export default function Equipo() {
  return (
    <section id="nosotros" aria-labelledby="founders-heading" className={`${styles.wrap} ${styles.section}`}>
      <p className={styles.eyebrow}>Nosotros</p>
      <h2 id="founders-heading">Las fundadoras</h2>
      <p className={styles.intro}>Desde Las Varillas, acompañamos a empresas y profesionales en cada etapa de una búsqueda laboral.</p>
      <div className={styles.founderRow}>
        {founders.map((founder) => (
          <article key={founder.name} className={styles.founder}>
            <div aria-hidden="true" className={styles.portrait}>{founder.initials}</div>
            <div className={styles.bio}>
              <h3>{founder.name}</h3>
              <strong>{founder.role}</strong>
              <p>{founder.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
