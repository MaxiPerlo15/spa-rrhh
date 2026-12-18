'use client'

import { useId, useState } from 'react'
import styles from './VacancyCard.module.css'

interface VacancyCardProps {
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
  onApply: (id: string, title: string) => void
}

const DAY_IN_MS = 1000 * 60 * 60 * 24

export function getVacancyPublishedLabel(createdAt?: string) {
  if (!createdAt) return null

  const publishedTime = new Date(createdAt).getTime()
  if (Number.isNaN(publishedTime)) return null

  const diffMs = Date.now() - publishedTime
  const diffDays = Math.floor(diffMs / DAY_IN_MS)

  if (diffDays < 2) return 'Nueva'
  return `Hace ${diffDays} días`
}

const workdayLabels = {
  FULL_TIME: 'Jornada Completa',
  PART_TIME: 'Media Jornada',
  PROJECT_BASED: 'Por Proyecto',
  INTERNSHIP: 'Pasantía',
}

const modalityLabels = {
  ON_SITE: 'Presencial',
  REMOTE: 'Remoto',
  HYBRID: 'Híbrido',
}

const iconPaths = {
  briefcase: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2 M8 7V5q0-2 2-2h4q2 0 2 2v2 M2 11q10 5 20 0 M12 12v3',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  building: 'M3 21h18M5 21V3h10v18m0-13h4v13M9 7h2m-2 4h2m-2 4h2',
  chevron: 'm5 9 7 7 7-7',
}

function CardIcon({ name, size = 16 }: { name: keyof typeof iconPaths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={iconPaths[name]} />
    </svg>
  )
}

export default function VacancyCard({ id, title, description, location, workday, modality, salary, requirements, benefits, createdAt, onApply }: VacancyCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const instanceId = useId()
  const titleId = `${instanceId}-title`
  const detailsId = `${instanceId}-details`
  const publishedTag = getVacancyPublishedLabel(createdAt)

  return (
    <article aria-labelledby={titleId} className={`group card-lift shadow-md border-blue-400 hover:translate-y-[-4px] ${styles.card}`}>
      <div className={styles.layout}>
        <div className={styles.top}>
          <span className={styles.icon}><CardIcon name="briefcase" size={25} /></span>
          {publishedTag && (
            <span className={publishedTag === 'Nueva' ? styles.newBadge : styles.age}>{publishedTag}</span>
          )}
        </div>

        <div className={styles.info}>
          <h3 id={titleId} className={`group-hover:text-primary-500 ${styles.title}`}>{title}</h3>
          <div className={styles.location}><CardIcon name="pin" size={17} />{location}</div>
          <div className={styles.tags}>
            <span><CardIcon name="clock" />{workdayLabels[workday]}</span>
            <span><CardIcon name="building" />{modalityLabels[modality]}</span>
            {salary && <strong>{salary}</strong>}
          </div>
          <p className={styles.description}>{description}</p>

          {showDetails && (
            <div id={detailsId} className={`animate-fade-in ${styles.details}`}>
              {requirements && <div><h4>Requisitos</h4><p>{requirements}</p></div>}
              {benefits && <div><h4>Beneficios</h4><p>{benefits}</p></div>}
            </div>
          )}
        </div>

        <div className={styles.actions}>
          {(requirements || benefits) && (
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              title={showDetails ? 'Ver menos' : 'Ver más detalles'}
              aria-expanded={showDetails}
              aria-controls={showDetails ? detailsId : undefined}
              className={styles.detailsButton}
            >
              {showDetails ? 'Ver menos detalles' : 'Ver más detalles'}
              <CardIcon name="chevron" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onApply(id, title)}
            className={`shine-effect group-hover:scale-105 px-10 py-3.5 ${styles.apply}`}
          >
            Postularme
          </button>
        </div>
      </div>
    </article>
  )
}
